"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  QrCode,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import {
  DEMO_TICKETS,
  type DemoTicketRecord,
} from "@/data/mock-data";

type ScanStatus = "valid" | "used" | "invalid";

interface ScanResult {
  status: ScanStatus;
  code: string;
  title: string;
  detail: string;
  ticket?: DemoTicketRecord;
}

interface ScanHistoryEntry {
  id: string;
  code: string;
  day: 1 | 2;
  status: ScanStatus;
  timeLabel: string;
}

function buildInitialLedger(): Record<string, DemoTicketRecord> {
  const unique: Record<string, DemoTicketRecord> = {};
  for (const [key, ticket] of Object.entries(DEMO_TICKETS)) {
    if (key !== "demo") {
      unique[key] = { ...ticket };
    }
  }
  return unique;
}

export default function ControlePage() {
  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);
  const [manualCode, setManualCode] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [ledger, setLedger] = useState<Record<string, DemoTicketRecord>>(
    buildInitialLedger
  );
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [history, setHistory] = useState<ScanHistoryEntry[]>([
    {
      id: "log-1",
      code: "EFD-2027-0092",
      day: 1,
      status: "valid",
      timeLabel: "19:14",
    },
    {
      id: "log-2",
      code: "EFD-2027-0031",
      day: 1,
      status: "valid",
      timeLabel: "19:02",
    },
  ]);

  const evaluateCode = (rawCode: string, day: 1 | 2) => {
    const clean = rawCode.trim().toUpperCase();
    if (!clean) return;

    const ticket = ledger[clean];
    const nowTime = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });

    if (!ticket || !ticket.isValid) {
      const invalidRes: ScanResult = {
        status: "invalid",
        code: clean,
        title: "Billet invalide",
        detail:
          "Référence introuvable ou billet annulé. Refuser l’accès et orienter vers le point d’accueil.",
      };
      setScanResult(invalidRes);
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          code: clean,
          day,
          status: "invalid",
          timeLabel: nowTime,
        },
        ...prev.slice(0, 7),
      ]);
      return;
    }

    const usedTimestamp = day === 1 ? ticket.day1UsedAt : ticket.day2UsedAt;
    if (usedTimestamp) {
      setScanResult({
        status: "used",
        code: clean,
        title: `Déjà utilisé — Jour ${day}`,
        detail: `Ce billet a déjà été validé pour le Jour ${day} (${usedTimestamp}). Double entrée refusée.`,
        ticket,
      });
      setHistory((prev) => [
        {
          id: `${Date.now()}`,
          code: clean,
          day,
          status: "used",
          timeLabel: nowTime,
        },
        ...prev.slice(0, 7),
      ]);
      return;
    }

    setScanResult({
      status: "valid",
      code: clean,
      title: `Billet valide — Jour ${day}`,
      detail: `Accès autorisé pour ${ticket.holderFirstName} ${ticket.holderLastName} (${
        ticket.passType === "vip" ? "Pass VIP" : "Pass Standard"
      }).`,
      ticket,
    });
  };

  const confirmEntry = () => {
    if (!scanResult || scanResult.status !== "valid" || !scanResult.ticket) {
      return;
    }
    const targetCode = scanResult.ticket.code;
    const nowTime = new Date().toLocaleTimeString("fr-FR", {
      hour: "2-digit",
      minute: "2-digit",
    });
    const stamp =
      selectedDay === 1
        ? `26 fév. 2027 · ${nowTime}`
        : `27 fév. 2027 · ${nowTime}`;

    setLedger((prev) => {
      const current = prev[targetCode];
      if (!current) return prev;
      return {
        ...prev,
        [targetCode]: {
          ...current,
          day1UsedAt: selectedDay === 1 ? stamp : current.day1UsedAt,
          day2UsedAt: selectedDay === 2 ? stamp : current.day2UsedAt,
        },
      };
    });

    setScanResult({
      status: "used",
      code: targetCode,
      title: `Entrée enregistrée — Jour ${selectedDay}`,
      detail: `Passage validé à ${nowTime}. Un second scan sur le Jour ${selectedDay} affichera « Déjà utilisé », tout en conservant l’accès pour l’autre journée.`,
      ticket: {
        ...scanResult.ticket,
        day1UsedAt: selectedDay === 1 ? stamp : scanResult.ticket.day1UsedAt,
        day2UsedAt: selectedDay === 2 ? stamp : scanResult.ticket.day2UsedAt,
      },
    });

    setHistory((prev) => [
      {
        id: `${Date.now()}`,
        code: targetCode,
        day: selectedDay,
        status: "valid",
        timeLabel: nowTime,
      },
      ...prev.slice(0, 7),
    ]);
  };

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        data-surface="dark"
        className="flex-1 py-8 sm:py-12"
        style={{
          backgroundColor: "var(--bg-obsidian)",
          color: "var(--ink-light)",
        }}
      >
        <div className="mx-auto max-w-[640px] px-4 sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium underline underline-offset-4"
              style={{ color: "var(--ink-light-muted)" }}
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Accueil</span>
            </Link>

            <button
              type="button"
              onClick={() => {
                setLedger(buildInitialLedger());
                setScanResult(null);
              }}
              className="tap-target inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium"
              style={{
                borderColor: "var(--line-dark)",
                color: "var(--ink-light-muted)",
              }}
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Réinitialiser démo</span>
            </button>
          </div>

          <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold">
            Contrôle des entrées
          </h1>
          <p
            className="mt-1 text-sm sm:text-base"
            style={{ color: "var(--ink-light-muted)" }}
          >
            Interface agent de terrain · Validation distincte Jour 1 et Jour 2.
          </p>

          {/* Sélecteur de journée */}
          <div
            role="group"
            aria-label="Sélectionner la journée de contrôle"
            className="mt-6 grid grid-cols-2 gap-2.5"
          >
            {[
              {
                day: 1 as const,
                label: "Jour 1 · Défilé",
                sub: "26 février 2027",
              },
              {
                day: 2 as const,
                label: "Jour 2 · Fashion Night",
                sub: "27 février 2027",
              },
            ].map((item) => {
              const active = selectedDay === item.day;
              return (
                <button
                  key={item.day}
                  type="button"
                  onClick={() => {
                    setSelectedDay(item.day);
                    if (scanResult) {
                      evaluateCode(scanResult.code, item.day);
                    }
                  }}
                  aria-pressed={active}
                  className="tap-target flex flex-col items-start rounded-sm border p-3.5 text-left transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--accent-gold-sand)"
                      : "var(--bg-charcoal)",
                    color: active ? "var(--ink-dark)" : "var(--ink-light)",
                    borderColor: active
                      ? "var(--accent-gold-sand)"
                      : "var(--line-dark)",
                  }}
                >
                  <span className="text-sm font-bold">{item.label}</span>
                  <span className="text-xs opacity-85 tabular-nums">
                    {item.sub}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Zone caméra / scan */}
          <section
            aria-label="Zone de scan QR Code"
            className="mt-6 rounded-sm border p-5"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-dark)",
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Camera
                  className="h-5 w-5 shrink-0"
                  style={{ color: "var(--accent-gold-sand)" }}
                  aria-hidden="true"
                />
                <h2 className="text-base font-semibold">Lecteur QR Code</h2>
              </div>

              <button
                type="button"
                onClick={() => setCameraActive((prev) => !prev)}
                className="tap-target btn-secondary-dark rounded-sm px-3 py-1.5 text-xs"
              >
                {cameraActive ? "Couper l’aperçu" : "Activer viseur démo"}
              </button>
            </div>

            <div
              className="mt-4 flex flex-col items-center justify-center rounded-sm border border-dashed p-6 text-center"
              style={{
                borderColor: cameraActive
                  ? "var(--accent-gold-sand)"
                  : "var(--line-dark)",
                backgroundColor: "var(--bg-obsidian)",
              }}
            >
              <QrCode
                className="h-14 w-14 shrink-0"
                style={{
                  color: cameraActive
                    ? "var(--accent-gold-sand)"
                    : "var(--ink-light-muted)",
                }}
                aria-hidden="true"
              />
              <p
                className="mt-3 text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {cameraActive
                  ? "Viseur caméra actif (mode simulation Phase 1). Utilisez les raccourcis ci-dessous ou saisissez un code."
                  : "Placez le QR Code du participant dans le cadre ou testez un scénario ci-dessous."}
              </p>

              <div className="mt-4 flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setManualCode("EFD-2027-0148");
                    evaluateCode("EFD-2027-0148", selectedDay);
                  }}
                  className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                  style={{
                    borderColor: "var(--state-valid)",
                    color: "var(--ink-light)",
                    backgroundColor: "rgba(30, 107, 72, 0.25)",
                  }}
                >
                  Tester billet valide
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualCode("EFD-2027-0031");
                    evaluateCode("EFD-2027-0031", selectedDay);
                  }}
                  className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                  style={{
                    borderColor: "var(--state-warn)",
                    color: "var(--ink-light)",
                    backgroundColor: "rgba(154, 91, 19, 0.25)",
                  }}
                >
                  Tester déjà utilisé
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualCode("EFD-INVALIDE");
                    evaluateCode("EFD-INVALIDE", selectedDay);
                  }}
                  className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                  style={{
                    borderColor: "var(--state-error)",
                    color: "var(--ink-light)",
                    backgroundColor: "rgba(166, 38, 38, 0.25)",
                  }}
                >
                  Tester invalide
                </button>
              </div>
            </div>

            {/* Saisie manuelle */}
            <form
              method="post"
              onSubmit={(e) => {
                e.preventDefault();
                evaluateCode(manualCode, selectedDay);
              }}
              className="mt-5"
            >
              <label htmlFor="manual-ticket-code" className="block text-sm font-medium">
                Saisie manuelle du code billet
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="manual-ticket-code"
                  type="text"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  placeholder="Ex. EFD-2027-0148"
                  className="flex-1 min-h-[44px] rounded-sm border px-3 py-2 text-base tabular-nums"
                  style={{
                    borderColor: "var(--line-dark)",
                    backgroundColor: "var(--bg-obsidian)",
                    color: "var(--ink-light)",
                  }}
                />
                <button
                  type="submit"
                  className="btn-primary-dark rounded-sm px-5 py-2.5 text-sm shrink-0"
                >
                  Vérifier
                </button>
              </div>
            </form>
          </section>

          {/* Résultat du contrôle (icône + texte + couleur) */}
          {scanResult && (
            <section
              role="status"
              aria-live="polite"
              className="mt-6 rounded-sm border p-5"
              style={{
                backgroundColor:
                  scanResult.status === "valid"
                    ? "var(--state-valid)"
                    : scanResult.status === "used"
                    ? "var(--state-warn)"
                    : "var(--state-error)",
                borderColor: "rgba(255,255,255,0.25)",
                color: "var(--bg-white)",
              }}
            >
              <div className="flex items-start gap-3">
                {scanResult.status === "valid" ? (
                  <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                ) : scanResult.status === "used" ? (
                  <AlertTriangle className="h-7 w-7 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="h-7 w-7 shrink-0" aria-hidden="true" />
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold tabular-nums opacity-90">
                    Code : {scanResult.code}
                  </p>
                  <h2 className="mt-0.5 text-xl font-bold">{scanResult.title}</h2>
                  <p className="mt-1.5 text-sm opacity-95">{scanResult.detail}</p>

                  {scanResult.status === "valid" && (
                    <button
                      type="button"
                      onClick={confirmEntry}
                      className="tap-target mt-4 inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm font-bold"
                      style={{
                        backgroundColor: "var(--bg-white)",
                        color: "var(--ink-dark)",
                      }}
                    >
                      Valider l’entrée (Jour {selectedDay})
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* Historique récent */}
          <section
            aria-label="Derniers contrôles"
            className="mt-6 rounded-sm border p-5"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-dark)",
            }}
          >
            <h2 className="text-sm font-semibold">Derniers passages enregistrés</h2>
            <ul className="mt-3 divide-y" style={{ borderColor: "var(--line-dark)" }}>
              {history.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                  style={{ borderColor: "var(--line-dark)" }}
                >
                  <div className="min-w-0">
                    <span className="font-semibold tabular-nums">{entry.code}</span>
                    <span
                      className="ml-2 text-xs"
                      style={{ color: "var(--ink-light-muted)" }}
                    >
                      Jour {entry.day} · {entry.timeLabel}
                    </span>
                  </div>
                  <span
                    className="rounded-sm px-2.5 py-0.5 text-xs font-semibold shrink-0"
                    style={{
                      backgroundColor:
                        entry.status === "valid"
                          ? "var(--state-valid)"
                          : entry.status === "used"
                          ? "var(--state-warn)"
                          : "var(--state-error)",
                      color: "var(--bg-white)",
                    }}
                  >
                    {entry.status === "valid"
                      ? "Valide"
                      : entry.status === "used"
                      ? "Déjà utilisé"
                      : "Invalide"}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
