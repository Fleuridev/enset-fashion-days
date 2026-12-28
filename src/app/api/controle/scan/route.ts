import { NextRequest, NextResponse } from "next/server";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureDatabaseSeeded } from "@/lib/seed";
import { requireStaff } from "@/lib/auth";
import { verifyQrPayload } from "@/lib/crypto";

function formatHour(date: Date): string {
  return date.toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatDayStamp(day: 1 | 2, date: Date): string {
  const prefix = day === 1 ? "26 fév. 2027" : "27 fév. 2027";
  return `${prefix} · ${formatHour(date)}`;
}

export async function GET() {
  await connection();
  await ensureDatabaseSeeded();
  const guard = await requireStaff(["ADMIN", "AGENT"]);
  if (guard.errorResponse) return guard.errorResponse;

  const [recentLogs, totalValidTickets, day1Count, day2Count] =
    await Promise.all([
      prisma.scanLog.findMany({
        orderBy: { createdAt: "desc" },
        take: 15,
      }),
      prisma.ticket.count({ where: { isValid: true } }),
      prisma.ticket.count({ where: { day1UsedAt: { not: null } } }),
      prisma.ticket.count({ where: { day2UsedAt: { not: null } } }),
    ]);

  return NextResponse.json({
    staff: guard.auth.staff,
    stats: {
      totalValidTickets,
      day1Count,
      day2Count,
    },
    history: recentLogs.map((log) => ({
      id: log.id,
      code: log.scannedCode,
      day: log.day as 1 | 2,
      status: log.status,
      detail: log.detail,
      gateName: log.gateName,
      timeLabel: formatHour(log.createdAt),
    })),
  });
}

export async function POST(request: NextRequest) {
  await ensureDatabaseSeeded();
  const guard = await requireStaff(["ADMIN", "AGENT"]);
  if (guard.errorResponse) return guard.errorResponse;

  try {
    const body = (await request.json()) as {
      rawCode?: unknown;
      day?: unknown;
      action?: unknown;
    };

    const rawInput = typeof body.rawCode === "string" ? body.rawCode.trim() : "";
    const day: 1 | 2 = body.day === 2 ? 2 : 1;
    const action = body.action === "confirm" ? "confirm" : "check";

    if (!rawInput) {
      return NextResponse.json(
        { error: "Veuillez scanner ou saisir un code billet." },
        { status: 400 }
      );
    }

    const parsed = verifyQrPayload(rawInput);
    const { staff } = guard.auth;

    if (parsed.signed && !parsed.validSignature) {
      await prisma.scanLog.create({
        data: {
          scannedCode: parsed.code.slice(0, 48),
          day,
          status: "FORGED",
          detail: "Signature cryptographique HMAC invalide.",
          staffId: staff.id,
          gateName: staff.gateLabel,
        },
      });
      return NextResponse.json({
        result: {
          status: "invalid",
          code: parsed.code,
          title: "QR Code falsifié ou altéré",
          detail:
            "Signature de sécurité invalide. Refuser l’accès et signaler à l’administration.",
        },
      });
    }

    const ticket = await prisma.ticket.findUnique({
      where: { code: parsed.code },
      include: { order: { select: { status: true } } },
    });

    if (
      !ticket ||
      !ticket.isValid ||
      ticket.order.status === "CANCELLED" ||
      ticket.order.status === "PENDING_PAYMENT"
    ) {
      const detail =
        ticket?.order.status === "PENDING_PAYMENT"
          ? "Commande enregistrée mais non encore confirmée / payée."
          : "Référence introuvable ou billet annulé. Refuser l’accès et orienter vers l’accueil.";

      await prisma.scanLog.create({
        data: {
          ticketId: ticket?.id ?? null,
          scannedCode: parsed.code,
          day,
          status: "INVALID",
          detail,
          staffId: staff.id,
          gateName: staff.gateLabel,
        },
      });

      return NextResponse.json({
        result: {
          status: "invalid",
          code: parsed.code,
          title: "Billet invalide",
          detail,
        },
      });
    }

    const existingUse = day === 1 ? ticket.day1UsedAt : ticket.day2UsedAt;
    if (existingUse) {
      const stamp = formatDayStamp(day, existingUse);
      await prisma.scanLog.create({
        data: {
          ticketId: ticket.id,
          scannedCode: ticket.code,
          day,
          status: "ALREADY_USED",
          detail: `Déjà validé pour le Jour ${day} (${stamp}).`,
          staffId: staff.id,
          gateName: staff.gateLabel,
        },
      });

      return NextResponse.json({
        result: {
          status: "used",
          code: ticket.code,
          title: `Déjà utilisé — Jour ${day}`,
          detail: `Ce billet a déjà été validé pour le Jour ${day} (${stamp}). Double entrée refusée.`,
          ticket: {
            code: ticket.code,
            holderFirstName: ticket.holderFirstName,
            holderLastName: ticket.holderLastName,
            passType: ticket.passType,
          },
        },
      });
    }

    if (action === "check") {
      return NextResponse.json({
        result: {
          status: "valid",
          code: ticket.code,
          title: `Billet valide — Jour ${day}`,
          detail: `Accès autorisé pour ${ticket.holderFirstName} ${ticket.holderLastName} (${
            ticket.passType === "vip" ? "Pass VIP" : "Pass Standard"
          })${parsed.signed ? " · QR signé vérifié" : " · Contrôle par référence"}.`,
          ticket: {
            code: ticket.code,
            holderFirstName: ticket.holderFirstName,
            holderLastName: ticket.holderLastName,
            passType: ticket.passType,
          },
        },
      });
    }

    // Validation atomique pour empêcher tout double scan simultané sur deux portes
    const now = new Date();
    const updatedCount = await prisma.$transaction(async (tx) => {
      const res = await tx.ticket.updateMany({
        where:
          day === 1
            ? { id: ticket.id, isValid: true, day1UsedAt: null }
            : { id: ticket.id, isValid: true, day2UsedAt: null },
        data:
          day === 1
            ? { day1UsedAt: now, day1GateName: staff.gateLabel }
            : { day2UsedAt: now, day2GateName: staff.gateLabel },
      });

      if (res.count === 1) {
        await tx.scanLog.create({
          data: {
            ticketId: ticket.id,
            scannedCode: ticket.code,
            day,
            status: "VALID",
            detail: `Entrée validée (${ticket.holderFirstName} ${ticket.holderLastName})`,
            staffId: staff.id,
            gateName: staff.gateLabel,
          },
        });
      }
      return res.count;
    });

    if (updatedCount === 0) {
      return NextResponse.json({
        result: {
          status: "used",
          code: ticket.code,
          title: `Déjà utilisé — Jour ${day}`,
          detail: `Validation simultanée détectée : ce billet vient d’être validé sur un autre appareil.`,
          ticket: {
            code: ticket.code,
            holderFirstName: ticket.holderFirstName,
            holderLastName: ticket.holderLastName,
            passType: ticket.passType,
          },
        },
      });
    }

    const timeLabel = formatHour(now);
    return NextResponse.json({
      result: {
        status: "confirmed",
        code: ticket.code,
        title: `Entrée enregistrée — Jour ${day}`,
        detail: `Passage validé à ${timeLabel} (${staff.gateLabel}). L’accès reste disponible pour l’autre journée si non utilisée.`,
        ticket: {
          code: ticket.code,
          holderFirstName: ticket.holderFirstName,
          holderLastName: ticket.holderLastName,
          passType: ticket.passType,
        },
      },
    });
  } catch (error) {
    console.error("[POST /api/controle/scan]", error);
    return NextResponse.json(
      { error: "Erreur lors de la vérification du billet." },
      { status: 500 }
    );
  }
}
