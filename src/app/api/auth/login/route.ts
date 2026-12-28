import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { verifySecret } from "@/lib/crypto";
import { attachSessionCookie, createStaffSession } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const body = (await request.json()) as {
      code?: unknown;
      secret?: unknown;
      portal?: unknown;
    };

    const rawCode = typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
    const rawSecret = typeof body.secret === "string" ? body.secret : "";
    const portal = body.portal === "admin" ? "admin" : "controle";

    if (!rawCode || !rawSecret) {
      return NextResponse.json(
        { error: "Veuillez saisir votre identifiant de poste et votre code secret." },
        { status: 400 }
      );
    }

    const account = await prisma.staffAccount.findUnique({
      where: { code: rawCode },
    });

    if (!account || !verifySecret(rawSecret, account.secretHash)) {
      return NextResponse.json(
        { error: "Identifiant ou code d’accès incorrect." },
        { status: 401 }
      );
    }

    if (!account.isActive) {
      return NextResponse.json(
        { error: "Ce poste est actuellement désactivé par l’administration." },
        { status: 403 }
      );
    }

    if (portal === "admin" && account.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Accès réservé aux administrateurs du comité MM-V." },
        { status: 403 }
      );
    }

    const { token, expiresAt } = await createStaffSession(
      account.id,
      request.headers.get("user-agent")
    );

    const isHttps =
      request.nextUrl.protocol === "https:" ||
      request.headers.get("x-forwarded-proto") === "https";

    const response = NextResponse.json({
      authenticated: true,
      staff: {
        id: account.id,
        code: account.code,
        displayName: account.displayName,
        role: account.role,
        gateLabel: account.gateLabel,
      },
    });
    attachSessionCookie(response, token, expiresAt, isHttps);
    return response;
  } catch (error) {
    console.error("[POST /api/auth/login]", error);
    return NextResponse.json(
      { error: "Erreur interne lors de la connexion." },
      { status: 500 }
    );
  }
}
