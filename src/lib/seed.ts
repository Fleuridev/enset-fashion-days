import { prisma } from "./prisma";
import { hashSecret, normalizePhone, signTicketCode } from "./crypto";
import { DEMO_ORDERS, DEMO_TICKETS, DEMO_TOMBOLA_ENTRIES } from "@/data/mock-data";

let seedPromise: Promise<void> | null = null;

async function runSeed() {
  const staffCount = await prisma.staffAccount.count();
  if (staffCount === 0) {
    const adminCode = (process.env.ADMIN_SEED_CODE || "ADMIN-MMV").trim().toUpperCase();
    const adminPass = process.env.ADMIN_SEED_PASSWORD || "EnsetAdmin2027!";
    const agentPin = process.env.AGENT_SEED_PIN || "262701";

    await prisma.staffAccount.createMany({
      data: [
        {
          code: adminCode,
          displayName: "Comité Accueil MM-V",
          role: "ADMIN",
          gateLabel: "Direction & Supervision",
          secretHash: hashSecret(adminPass),
          isActive: true,
        },
        {
          code: "PORTE-ENSET",
          displayName: "Contrôle Entrée Porte A",
          role: "AGENT",
          gateLabel: "Porte A · Défilé",
          secretHash: hashSecret(agentPin),
          isActive: true,
        },
        {
          code: "ACCES-VIP",
          displayName: "Contrôle Entrée VIP",
          role: "AGENT",
          gateLabel: "Entrée Carré VIP",
          secretHash: hashSecret(agentPin),
          isActive: true,
        },
      ],
    });
  }

  const settingCount = await prisma.eventSetting.count();
  if (settingCount === 0) {
    await prisma.eventSetting.createMany({
      data: [
        {
          key: "venue_expo",
          value: "ENSET Lokossa (piste · en attente de confirmation)",
          confirmed: false,
        },
        {
          key: "venue_show",
          value: "Maison des Jeunes d’Agnivedji (piste · en attente de confirmation)",
          confirmed: false,
        },
      ],
    });
  }

  const orderCount = await prisma.eventOrder.count();
  if (orderCount === 0) {
    for (const demoOrder of DEMO_ORDERS) {
      const unitPrice = demoOrder.passType === "vip" ? 5000 : 2000;
      const [firstName, ...rest] = demoOrder.holder.split(" ");
      const order = await prisma.eventOrder.create({
        data: {
          orderRef: demoOrder.ref,
          firstName: firstName || demoOrder.holder,
          lastName: rest.join(" ") || "Participant",
          phone: demoOrder.phone,
          phoneNormalized: normalizePhone(demoOrder.phone),
          passType: demoOrder.passType,
          quantity: demoOrder.quantity,
          unitPriceFcfa: unitPrice,
          totalFcfa: demoOrder.totalFcfa,
          operator: demoOrder.operator,
          status: "CONFIRMED_SANDBOX",
          paymentProvider: "NONE",
        },
      });

      const suffixRef = demoOrder.ref.split("-").pop() || "0000";
      const existingMatchingDemo = Object.entries(DEMO_TICKETS).find(
        ([k, t]) => k !== "demo" && t.orderRef === demoOrder.ref
      )?.[1];

      for (let i = 0; i < demoOrder.quantity; i += 1) {
        const code =
          i === 0 && existingMatchingDemo
            ? existingMatchingDemo.code
            : `EFD-2027-${suffixRef}${i === 0 ? "" : `-${i + 1}`}`;
        const d1Used =
          i === 0 && existingMatchingDemo?.day1UsedAt
            ? new Date("2027-02-26T19:14:00+01:00")
            : null;
        const d2Used =
          i === 0 && existingMatchingDemo?.day2UsedAt
            ? new Date("2027-02-27T19:28:00+01:00")
            : null;

        await prisma.ticket.create({
          data: {
            code,
            qrToken: signTicketCode(code),
            orderId: order.id,
            holderFirstName: order.firstName,
            holderLastName: order.lastName,
            phone: order.phone,
            phoneNormalized: order.phoneNormalized,
            email: existingMatchingDemo?.email ?? null,
            passType: order.passType,
            amountFcfa: unitPrice,
            isValid: true,
            day1UsedAt: d1Used,
            day1GateName: d1Used ? "Porte A · Défilé" : null,
            day2UsedAt: d2Used,
            day2GateName: d2Used ? "Entrée Carré VIP" : null,
          },
        });
      }
    }

    const demoEntries = Object.entries(DEMO_TICKETS).filter(
      ([key]) => key !== "demo"
    );
    for (const [, ticket] of demoEntries) {
      const existingTicket = await prisma.ticket.findUnique({
        where: { code: ticket.code },
      });
      if (existingTicket) continue;

      const order = await prisma.eventOrder.create({
        data: {
          orderRef: ticket.orderRef,
          firstName: ticket.holderFirstName,
          lastName: ticket.holderLastName,
          phone: ticket.phone,
          phoneNormalized: normalizePhone(ticket.phone),
          email: ticket.email,
          passType: ticket.passType,
          quantity: 1,
          unitPriceFcfa: ticket.amountFcfa,
          totalFcfa: ticket.amountFcfa,
          operator: "MTN MoMo",
          status: "CONFIRMED_SANDBOX",
          paymentProvider: "NONE",
        },
      });

      await prisma.ticket.create({
        data: {
          code: ticket.code,
          qrToken: signTicketCode(ticket.code),
          orderId: order.id,
          holderFirstName: ticket.holderFirstName,
          holderLastName: ticket.holderLastName,
          phone: ticket.phone,
          phoneNormalized: normalizePhone(ticket.phone),
          email: ticket.email,
          passType: ticket.passType,
          amountFcfa: ticket.amountFcfa,
          isValid: ticket.isValid,
          day1UsedAt: ticket.day1UsedAt ? new Date("2027-02-26T19:14:00+01:00") : null,
          day1GateName: ticket.day1UsedAt ? "Porte A · Défilé" : null,
          day2UsedAt: ticket.day2UsedAt ? new Date("2027-02-27T19:28:00+01:00") : null,
          day2GateName: ticket.day2UsedAt ? "Entrée Carré VIP" : null,
        },
      });
    }
  }

  const tirageCount = await prisma.tirageEntry.count();
  if (tirageCount === 0) {
    for (const entry of DEMO_TOMBOLA_ENTRIES) {
      const [firstName, ...rest] = entry.participant.split(" ");
      const unitPrice = entry.tier === "premium" ? 500 : 200;
      await prisma.tirageEntry.create({
        data: {
          ticketNumber: entry.ticketNumber,
          participantFirstName: firstName || entry.participant,
          participantLastName: rest.join(" ") || "Participant",
          phone: entry.phone,
          phoneNormalized: normalizePhone(entry.phone),
          tier: entry.tier,
          quantity: entry.quantity,
          unitPriceFcfa: unitPrice,
          totalFcfa: entry.totalFcfa,
          operator: entry.operator,
          status: "CONFIRMED_SANDBOX",
        },
      });
    }
  }
}

export async function ensureDatabaseSeeded() {
  if (!seedPromise) {
    seedPromise = runSeed().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  await seedPromise;
}
