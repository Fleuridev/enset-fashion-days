import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import { generateSessionToken, hashSessionToken } from "./crypto";

export const SESSION_COOKIE_NAME = "efd_staff_session";
const SESSION_DURATION_MS = 12 * 60 * 60 * 1000; // 12 heures

export type StaffRole = "ADMIN" | "AGENT";

export interface AuthenticatedStaff {
  sessionId: string;
  staff: {
    id: string;
    code: string;
    displayName: string;
    role: StaffRole;
    gateLabel: string;
  };
}

export async function createStaffSession(
  staffId: string,
  userAgent?: string | null
) {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.$transaction([
    prisma.staffSession.create({
      data: {
        tokenHash,
        staffId,
        expiresAt,
        userAgent: userAgent ? userAgent.slice(0, 200) : null,
      },
    }),
    prisma.staffAccount.update({
      where: { id: staffId },
      data: { lastLoginAt: new Date() },
    }),
  ]);

  return { token, expiresAt };
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
  isHttps = false
) {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse, isHttps = false) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentStaffSession(): Promise<AuthenticatedStaff | null> {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return null;

  const tokenHash = hashSessionToken(rawToken);
  const session = await prisma.staffSession.findUnique({
    where: { tokenHash },
    include: { staff: true },
  });

  if (
    !session ||
    session.revokedAt !== null ||
    session.expiresAt.getTime() <= Date.now() ||
    !session.staff.isActive
  ) {
    return null;
  }

  return {
    sessionId: session.id,
    staff: {
      id: session.staff.id,
      code: session.staff.code,
      displayName: session.staff.displayName,
      role: session.staff.role as StaffRole,
      gateLabel: session.staff.gateLabel,
    },
  };
}

export async function requireStaff(
  allowedRoles: StaffRole[]
): Promise<
  | { auth: AuthenticatedStaff; errorResponse?: never }
  | { auth?: never; errorResponse: NextResponse }
> {
  const auth = await getCurrentStaffSession();
  if (!auth) {
    return {
      errorResponse: NextResponse.json(
        { error: "Authentification requise pour accéder à cette ressource." },
        { status: 401 }
      ),
    };
  }

  if (!allowedRoles.includes(auth.staff.role)) {
    return {
      errorResponse: NextResponse.json(
        { error: "Droits insuffisants pour cette action." },
        { status: 403 }
      ),
    };
  }

  return { auth };
}

export async function revokeCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawToken) return;

  const tokenHash = hashSessionToken(rawToken);
  await prisma.staffSession.updateMany({
    where: { tokenHash, revokedAt: null },
    data: { revokedAt: new Date() },
  });
}
