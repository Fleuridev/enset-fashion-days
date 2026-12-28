import { NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { requireStaff } from "@/lib/auth";

function csvCell(value: unknown): string {
  const str = String(value ?? "");
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  return `"${safe.replace(/"/g, '""')}"`;
}

export async function GET() {
  await connection();
  await ensureDatabaseSeeded();
  const guard = await requireStaff(["ADMIN"]);
  if (guard.errorResponse) return guard.errorResponse;

  const orders = await prisma.eventOrder.findMany({
    include: { tickets: { select: { code: true } } },
    orderBy: { createdAt: "desc" },
  });

  const header =
    "Reference,Participant,Telephone,Pass,Quantite,Total_FCFA,Operateur,Statut,Billets,Date";
  const rows = orders.map((o) =>
    [
      csvCell(o.orderRef),
      csvCell(`${o.firstName} ${o.lastName}`),
      csvCell(o.phone),
      csvCell(o.passType),
      csvCell(o.quantity),
      csvCell(o.totalFcfa),
      csvCell(o.operator),
      csvCell(o.status),
      csvCell(o.tickets.map((t) => t.code).join(" | ")),
      csvCell(o.createdAt.toISOString()),
    ].join(",")
  );

  const csv = [header, ...rows].join("\n");
  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="ventes-enset-fashion-days.csv"',
      "Cache-Control": "no-store",
    },
  });
}
