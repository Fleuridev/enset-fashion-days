import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import {
  generateUniqueCode,
  normalizePhone,
  signTicketCode,
} from "@/lib/crypto";

const ALLOWED_OPERATORS = new Set(["MTN MoMo", "Moov Money", "Celtiis Cash"]);

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const body = (await request.json()) as {
      firstName?: unknown;
      lastName?: unknown;
      phone?: unknown;
      email?: unknown;
      passType?: unknown;
      quantity?: unknown;
      operator?: unknown;
      mode?: unknown;
    };

    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
    const passType = body.passType === "vip" ? "vip" : "standard";
    const quantity = Number(body.quantity);
    const operator =
      typeof body.operator === "string" && ALLOWED_OPERATORS.has(body.operator)
        ? body.operator
        : "MTN MoMo";

    if (!firstName || !lastName) {
      return NextResponse.json(
        { error: "Veuillez renseigner votre prénom et votre nom." },
        { status: 400 }
      );
    }

    const phoneNormalized = normalizePhone(phone);
    if (phoneNormalized.length < 8) {
      return NextResponse.json(
        { error: "Veuillez saisir un numéro Mobile Money valide (au moins 8 chiffres)." },
        { status: 400 }
      );
    }

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return NextResponse.json(
        { error: "La quantité doit être comprise entre 1 et 10 billets." },
        { status: 400 }
      );
    }

    const unitPriceFcfa = passType === "vip" ? 5000 : 2000;
    const totalFcfa = unitPriceFcfa * quantity;
    const sandboxAllowed = process.env.ALLOW_SANDBOX_ISSUE === "true";
    const shouldIssueSandbox = body.mode === "sandbox" && sandboxAllowed;
    const orderStatus = shouldIssueSandbox
      ? "CONFIRMED_SANDBOX"
      : "PENDING_PAYMENT";

    const result = await prisma.$transaction(async (tx) => {
      const orderRef = generateUniqueCode("CMD-MMV-2027");
      const order = await tx.eventOrder.create({
        data: {
          orderRef,
          firstName: firstName.slice(0, 60),
          lastName: lastName.slice(0, 60),
          phone: phone.slice(0, 30),
          phoneNormalized,
          email: emailRaw ? emailRaw.slice(0, 120) : null,
          passType,
          quantity,
          unitPriceFcfa,
          totalFcfa,
          operator,
          status: orderStatus,
          paymentProvider: "NONE",
        },
      });

      const createdTickets = [];
      if (shouldIssueSandbox) {
        for (let i = 0; i < quantity; i += 1) {
          const code = generateUniqueCode("EFD-2027");
          const qrToken = signTicketCode(code);
          const ticket = await tx.ticket.create({
            data: {
              code,
              qrToken,
              orderId: order.id,
              holderFirstName: order.firstName,
              holderLastName: order.lastName,
              phone: order.phone,
              phoneNormalized: order.phoneNormalized,
              email: order.email,
              passType,
              amountFcfa: unitPriceFcfa,
              isValid: true,
            },
          });
          createdTickets.push(ticket);
        }
      }

      return { order, tickets: createdTickets };
    });

    return NextResponse.json(
      {
        order: {
          orderRef: result.order.orderRef,
          status: result.order.status,
          passType: result.order.passType,
          quantity: result.order.quantity,
          totalFcfa: result.order.totalFcfa,
          operator: result.order.operator,
        },
        tickets: result.tickets.map((t) => ({
          code: t.code,
          passType: t.passType,
          amountFcfa: t.amountFcfa,
        })),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/orders]", error);
    return NextResponse.json(
      { error: "Impossible d’enregistrer la commande pour le moment." },
      { status: 500 }
    );
  }
}
