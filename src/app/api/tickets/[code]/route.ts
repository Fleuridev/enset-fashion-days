import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { signTicketCode } from "@/lib/crypto";
import { DEMO_TICKETS } from "@/data/mock-data";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  await connection();
  await ensureDatabaseSeeded();
  const { code } = await context.params;
  const decoded = decodeURIComponent(code).trim().toUpperCase();

  if (decoded === "DEMO") {
    const demo = DEMO_TICKETS.demo;
    return NextResponse.json({
      ticket: {
        code: demo.code,
        qrToken: signTicketCode(demo.code),
        holderFirstName: demo.holderFirstName,
        holderLastName: demo.holderLastName,
        passType: demo.passType,
        amountFcfa: demo.amountFcfa,
        orderRef: demo.orderRef,
        orderStatus: "CONFIRMED_SANDBOX",
        isValid: demo.isValid,
        day1UsedAt: demo.day1UsedAt,
        day2UsedAt: demo.day2UsedAt,
        isDemoFallback: true,
      },
    });
  }

  const ticket = await prisma.ticket.findUnique({
    where: { code: decoded },
    include: {
      order: {
        select: {
          orderRef: true,
          status: true,
        },
      },
    },
  });

  if (!ticket) {
    return NextResponse.json(
      { error: "Billet introuvable." },
      { status: 404 }
    );
  }

  return NextResponse.json({
    ticket: {
      code: ticket.code,
      qrToken: ticket.qrToken,
      holderFirstName: ticket.holderFirstName,
      holderLastName: ticket.holderLastName,
      passType: ticket.passType,
      amountFcfa: ticket.amountFcfa,
      orderRef: ticket.order.orderRef,
      orderStatus: ticket.order.status,
      isValid: ticket.isValid,
      day1UsedAt: ticket.day1UsedAt ? ticket.day1UsedAt.toISOString() : null,
      day2UsedAt: ticket.day2UsedAt ? ticket.day2UsedAt.toISOString() : null,
      isDemoFallback: false,
    },
  });
}
