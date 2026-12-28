import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { requireStaff } from "@/lib/auth";
import { generateUniqueCode, hashSecret, signTicketCode } from "@/lib/crypto";

export async function GET() {
  await connection();
  await ensureDatabaseSeeded();
  const guard = await requireStaff(["ADMIN"]);
  if (guard.errorResponse) return guard.errorResponse;

  const [orders, tirageEntries, staffAccounts, scanLogs, settings, tickets] =
    await Promise.all([
      prisma.eventOrder.findMany({
        include: {
          tickets: {
            select: { code: true, isValid: true, day1UsedAt: true, day2UsedAt: true },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.tirageEntry.findMany({
        orderBy: { createdAt: "desc" },
        take: 100,
      }),
      prisma.staffAccount.findMany({
        include: {
          sessions: {
            where: {
              revokedAt: null,
              expiresAt: { gt: new Date() },
            },
            select: { id: true },
          },
        },
        orderBy: [{ role: "asc" }, { createdAt: "asc" }],
      }),
      prisma.scanLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 40,
      }),
      prisma.eventSetting.findMany({
        orderBy: { key: "asc" },
      }),
      prisma.ticket.findMany({
        select: { passType: true, isValid: true, day1UsedAt: true, day2UsedAt: true },
      }),
    ]);

  const confirmedOrders = orders.filter(
    (o) => o.status === "PAID" || o.status === "CONFIRMED_SANDBOX"
  );
  const ticketRevenue = confirmedOrders.reduce((s, o) => s + o.totalFcfa, 0);
  const tirageRevenue = tirageEntries
    .filter((t) => t.status === "PAID" || t.status === "CONFIRMED_SANDBOX")
    .reduce((s, t) => s + t.totalFcfa, 0);

  return NextResponse.json({
    staff: guard.auth.staff,
    metrics: {
      ticketRevenue,
      tirageRevenue,
      standardCount: tickets.filter((t) => t.isValid && t.passType === "standard").length,
      vipCount: tickets.filter((t) => t.isValid && t.passType === "vip").length,
      pendingOrdersCount: orders.filter((o) => o.status === "PENDING_PAYMENT").length,
      day1Checkins: tickets.filter((t) => t.day1UsedAt !== null).length,
      day2Checkins: tickets.filter((t) => t.day2UsedAt !== null).length,
    },
    orders: orders.map((o) => ({
      id: o.id,
      orderRef: o.orderRef,
      holder: `${o.firstName} ${o.lastName}`,
      phone: o.phone,
      passType: o.passType,
      quantity: o.quantity,
      totalFcfa: o.totalFcfa,
      operator: o.operator,
      status: o.status,
      ticketCodes: o.tickets.map((t) => t.code),
      createdAt: o.createdAt.toISOString(),
    })),
    tirageEntries: tirageEntries.map((e) => ({
      id: e.id,
      ticketNumber: e.ticketNumber,
      participant: `${e.participantFirstName} ${e.participantLastName}`,
      phone: e.phone,
      tier: e.tier,
      quantity: e.quantity,
      totalFcfa: e.totalFcfa,
      operator: e.operator,
      status: e.status,
      isWinner: e.isWinner,
      createdAt: e.createdAt.toISOString(),
    })),
    staffAccounts: staffAccounts.map((a) => ({
      id: a.id,
      code: a.code,
      displayName: a.displayName,
      role: a.role,
      gateLabel: a.gateLabel,
      isActive: a.isActive,
      activeSessionsCount: a.sessions.length,
      lastLoginAt: a.lastLoginAt ? a.lastLoginAt.toISOString() : null,
    })),
    scanLogs: scanLogs.map((l) => ({
      id: l.id,
      scannedCode: l.scannedCode,
      day: l.day,
      status: l.status,
      detail: l.detail,
      gateName: l.gateName,
      createdAt: l.createdAt.toISOString(),
    })),
    settings,
  });
}

export async function PATCH(request: NextRequest) {
  await ensureDatabaseSeeded();
  const guard = await requireStaff(["ADMIN"]);
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = (await request.json()) as Record<string, unknown>;
    const action = typeof body.action === "string" ? body.action : "";

    if (action === "confirm_order") {
      const orderId = typeof body.orderId === "string" ? body.orderId : "";
      const order = await prisma.eventOrder.findUnique({
        where: { id: orderId },
        include: { tickets: true },
      });
      if (!order) {
        return NextResponse.json({ error: "Commande introuvable." }, { status: 404 });
      }
      if (order.status !== "PENDING_PAYMENT") {
        return NextResponse.json(
          { error: "Cette commande n’est plus en attente." },
          { status: 400 }
        );
      }

      await prisma.$transaction(async (tx) => {
        await tx.eventOrder.update({
          where: { id: order.id },
          data: { status: "CONFIRMED_SANDBOX" },
        });
        if (order.tickets.length === 0) {
          for (let i = 0; i < order.quantity; i += 1) {
            const code = generateUniqueCode("EFD-2027");
            await tx.ticket.create({
              data: {
                code,
                qrToken: signTicketCode(code),
                orderId: order.id,
                holderFirstName: order.firstName,
                holderLastName: order.lastName,
                phone: order.phone,
                phoneNormalized: order.phoneNormalized,
                email: order.email,
                passType: order.passType,
                amountFcfa: order.unitPriceFcfa,
                isValid: true,
              },
            });
          }
        }
      });

      return NextResponse.json({ ok: true, message: "Commande confirmée et billets générés." });
    }

    if (action === "cancel_order") {
      const orderId = typeof body.orderId === "string" ? body.orderId : "";
      await prisma.$transaction([
        prisma.eventOrder.update({
          where: { id: orderId },
          data: { status: "CANCELLED" },
        }),
        prisma.ticket.updateMany({
          where: { orderId },
          data: { isValid: false },
        }),
      ]);
      return NextResponse.json({ ok: true, message: "Commande annulée et billets invalidés." });
    }

    if (action === "confirm_tirage") {
      const entryId = typeof body.entryId === "string" ? body.entryId : "";
      await prisma.tirageEntry.update({
        where: { id: entryId },
        data: { status: "CONFIRMED_SANDBOX" },
      });
      return NextResponse.json({ ok: true, message: "Participation confirmée." });
    }

    if (action === "create_agent") {
      const code =
        typeof body.code === "string" ? body.code.trim().toUpperCase() : "";
      const displayName =
        typeof body.displayName === "string" ? body.displayName.trim() : "";
      const gateLabel =
        typeof body.gateLabel === "string" ? body.gateLabel.trim() : "";
      const pin = typeof body.pin === "string" ? body.pin.trim() : "";

      if (!code || !displayName || !gateLabel || pin.length < 4) {
        return NextResponse.json(
          { error: "Code, nom, poste et PIN (min. 4 caractères) requis." },
          { status: 400 }
        );
      }

      const existing = await prisma.staffAccount.findUnique({ where: { code } });
      if (existing) {
        return NextResponse.json(
          { error: `L’identifiant ${code} existe déjà.` },
          { status: 409 }
        );
      }

      await prisma.staffAccount.create({
        data: {
          code: code.slice(0, 32),
          displayName: displayName.slice(0, 60),
          role: "AGENT",
          gateLabel: gateLabel.slice(0, 60),
          secretHash: hashSecret(pin),
          isActive: true,
        },
      });
      return NextResponse.json({ ok: true, message: `Agent ${code} créé.` });
    }

    if (action === "toggle_staff") {
      const staffId = typeof body.staffId === "string" ? body.staffId : "";
      if (staffId === guard.auth.staff.id) {
        return NextResponse.json(
          { error: "Impossible de désactiver votre propre compte administrateur." },
          { status: 400 }
        );
      }

      const target = await prisma.staffAccount.findUnique({
        where: { id: staffId },
      });
      if (!target) {
        return NextResponse.json({ error: "Compte introuvable." }, { status: 404 });
      }

      const nextActive = !target.isActive;
      await prisma.$transaction(async (tx) => {
        await tx.staffAccount.update({
          where: { id: staffId },
          data: { isActive: nextActive },
        });
        if (!nextActive) {
          await tx.staffSession.updateMany({
            where: { staffId, revokedAt: null },
            data: { revokedAt: new Date() },
          });
        }
      });

      return NextResponse.json({
        ok: true,
        message: nextActive ? "Poste réactivé." : "Poste désactivé et sessions coupées.",
      });
    }

    if (action === "revoke_sessions") {
      const staffId = typeof body.staffId === "string" ? body.staffId : "";
      await prisma.staffSession.updateMany({
        where: { staffId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
      return NextResponse.json({
        ok: true,
        message: "Toutes les sessions actives de ce poste ont été révoquées.",
      });
    }

    if (action === "update_venues") {
      const venueExpo =
        typeof body.venueExpo === "string" ? body.venueExpo.trim() : "";
      const venueShow =
        typeof body.venueShow === "string" ? body.venueShow.trim() : "";
      const confirmed = body.confirmed === true;

      if (!venueExpo || !venueShow) {
        return NextResponse.json(
          { error: "Veuillez renseigner les deux lieux." },
          { status: 400 }
        );
      }

      await prisma.$transaction([
        prisma.eventSetting.upsert({
          where: { key: "venue_expo" },
          update: { value: venueExpo, confirmed },
          create: { key: "venue_expo", value: venueExpo, confirmed },
        }),
        prisma.eventSetting.upsert({
          where: { key: "venue_show" },
          update: { value: venueShow, confirmed },
          create: { key: "venue_show", value: venueShow, confirmed },
        }),
      ]);

      return NextResponse.json({ ok: true, message: "Lieux mis à jour." });
    }

    return NextResponse.json({ error: "Action inconnue." }, { status: 400 });
  } catch (error) {
    console.error("[PATCH /api/admin/overview]", error);
    return NextResponse.json(
      { error: "Impossible d’exécuter l’opération." },
      { status: 500 }
    );
  }
}
