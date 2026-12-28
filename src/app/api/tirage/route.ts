import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { generateUniqueCode, normalizePhone } from "@/lib/crypto";

const ALLOWED_OPERATORS = new Set(["MTN MoMo", "Moov Money", "Celtiis Cash"]);

export async function POST(request: NextRequest) {
  try {
    await ensureDatabaseSeeded();
    const body = (await request.json()) as {
      firstName?: unknown;
      lastName?: unknown;
      phone?: unknown;
      email?: unknown;
      tier?: unknown;
      quantity?: unknown;
      operator?: unknown;
      mode?: unknown;
    };

    const firstName = typeof body.firstName === "string" ? body.firstName.trim() : "";
    const lastName = typeof body.lastName === "string" ? body.lastName.trim() : "";
    const phone = typeof body.phone === "string" ? body.phone.trim() : "";
    const emailRaw = typeof body.email === "string" ? body.email.trim() : "";
    const tier = body.tier === "premium" ? "premium" : "standard";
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

    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 20) {
      return NextResponse.json(
        { error: "La quantité doit être comprise entre 1 et 20 participations." },
        { status: 400 }
      );
    }

    const unitPriceFcfa = tier === "premium" ? 500 : 200;
    const totalFcfa = unitPriceFcfa * quantity;
    const sandboxAllowed = process.env.ALLOW_SANDBOX_ISSUE === "true";
    const status =
      body.mode === "sandbox" && sandboxAllowed
        ? "CONFIRMED_SANDBOX"
        : "PENDING_PAYMENT";

    const entry = await prisma.tirageEntry.create({
      data: {
        ticketNumber: generateUniqueCode("TIR-2027"),
        participantFirstName: firstName.slice(0, 60),
        participantLastName: lastName.slice(0, 60),
        phone: phone.slice(0, 30),
        phoneNormalized,
        email: emailRaw ? emailRaw.slice(0, 120) : null,
        tier,
        quantity,
        unitPriceFcfa,
        totalFcfa,
        operator,
        status,
      },
    });

    return NextResponse.json(
      {
        entry: {
          ticketNumber: entry.ticketNumber,
          tier: entry.tier,
          quantity: entry.quantity,
          totalFcfa: entry.totalFcfa,
          operator: entry.operator,
          status: entry.status,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[POST /api/tirage]", error);
    return NextResponse.json(
      { error: "Impossible d’enregistrer la participation pour le moment." },
      { status: 500 }
    );
  }
}
