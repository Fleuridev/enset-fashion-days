import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { normalizePhone } from "@/lib/crypto";

export async function GET(request: NextRequest) {
  await connection();
  await ensureDatabaseSeeded();
  const rawQuery = request.nextUrl.searchParams.get("q")?.trim() ?? "";

  if (!rawQuery) {
    return NextResponse.json(
      { error: "Veuillez saisir une référence billet ou un numéro de téléphone." },
      { status: 400 }
    );
  }

  const upper = rawQuery.toUpperCase();
  const phoneDigits = normalizePhone(rawQuery);

  const orConditions: Array<Record<string, unknown>> = [
    { code: upper },
    { order: { orderRef: upper } },
  ];

  if (phoneDigits.length >= 8) {
    orConditions.push({ phoneNormalized: { endsWith: phoneDigits.slice(-8) } });
  }

  const matches = await prisma.ticket.findMany({
    where: { OR: orConditions },
    include: {
      order: {
        select: {
          orderRef: true,
          status: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 10,
  });

  // Vérifier aussi les commandes en attente de paiement sans billet encore émis
  const pendingOrders =
    matches.length === 0
      ? await prisma.eventOrder.findMany({
          where: {
            OR: [
              { orderRef: upper },
              ...(phoneDigits.length >= 8
                ? [{ phoneNormalized: { endsWith: phoneDigits.slice(-8) } }]
                : []),
            ],
            status: "PENDING_PAYMENT",
          },
          orderBy: { createdAt: "desc" },
          take: 5,
        })
      : [];

  return NextResponse.json({
    tickets: matches.map((t) => ({
      code: t.code,
      holderFirstName: t.holderFirstName,
      holderLastName: t.holderLastName,
      passType: t.passType,
      amountFcfa: t.amountFcfa,
      orderRef: t.order.orderRef,
      orderStatus: t.order.status,
      isValid: t.isValid,
      day1UsedAt: t.day1UsedAt ? t.day1UsedAt.toISOString() : null,
      day2UsedAt: t.day2UsedAt ? t.day2UsedAt.toISOString() : null,
    })),
    pendingOrders: pendingOrders.map((o) => ({
      orderRef: o.orderRef,
      holderName: `${o.firstName} ${o.lastName}`,
      passType: o.passType,
      quantity: o.quantity,
      totalFcfa: o.totalFcfa,
      status: o.status,
    })),
  });
}
