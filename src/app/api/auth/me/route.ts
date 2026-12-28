import { NextResponse } from "next/server";
import { connection } from "next/server";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { getCurrentStaffSession } from "@/lib/auth";

export async function GET() {
  await connection();
  await ensureDatabaseSeeded();
  const auth = await getCurrentStaffSession();

  if (!auth) {
    return NextResponse.json({ authenticated: false, staff: null });
  }

  return NextResponse.json({
    authenticated: true,
    staff: auth.staff,
  });
}
