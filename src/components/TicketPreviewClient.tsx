"use client";

import { useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  MapPin,
  ShieldCheck,
} from "lucide-react";
import {
  DEMO_TICKETS,
  EVENT_INFO,
  formatFcfa,
  type DemoTicketRecord,
  type PassCategory,
} from "@/data/mock-data";
import { QrCodeSvg } from "./QrCodeSvg";

interface TicketPreviewClientProps {
  codeParam: string;
}

type DemoDayMode = "unused" | "day1" | "both";

export function TicketPreviewClient({ codeParam }: TicketPreviewClientProps) {
  const searchParams = useSearchParams();
  const normalizedCode = decodeURIComponent(codeParam);
  const baseTicket: DemoTicketRecord =
    DEMO_TICKETS[normalizedCode] ?? DEMO_TICKETS.demo;

  const holderOverride = searchParams.get("holder");
  const passOverride = searchParams.get("pass") as PassCategory | null;

  const initialMode: DemoDayMode =
    baseTicket.day1UsedAt && baseTicket.day2UsedAt
      ? "both"
      : baseTicket.day1UsedAt
      ? "day1"
      : "unused";

  const [demoMode, setDemoMode] = useState<DemoDayMode>(initialMode);

  const passType: PassCategory =
    passOverride === "standard" || passOverride === "vip"
      ? passOverride
      : baseTicket.passType;

  const isVip = passType === "vip";
  const passLabel = isVip ? "Pass VIP" : "Pass Standard";
  const priceFcfa = isVip ? 5000 : 2000;
  const holderName =
    holderOverride && holderOverride.trim().length > 0
      ? holderOverride.trim()
      : `${baseTicket.holderFirstName} ${baseTicket.holderLastName}`;

  const day1UsedAt =
    demoMode === "day1" || demoMode === "both"
      ? baseTicket.day1UsedAt ?? "26 fév. 2027 · 19:12"
      : null;

  const day2UsedAt =
    demoMode === "both"
      ? baseTicket.day2UsedAt ?? "27 fév. 2027 · 19:35"
      : null;

  return (
    <div
      data-surface="light"
      className="py-10 sm:py-14"
      style={{
        backgroundColor: "var(--bg-greige)",
        color: "var(--ink-dark)",
      }}
    >
      <div className="mx-auto max-w-[860px] px-4 sm:px-6">
        {/* Navigation & barre de simulation */}
        <div className="no-print mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/#billetterie"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à la billetterie</span>
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--ink-dark-muted)" }}
            >
              État du billet :
            </span>
            {(
              [
                { id: "unused", label: "Non utilisé" },
                { id: "day1", label: "Jour 1 scanné" },
                { id: "both", label: "Jours 1 & 2 scannés" },
              ] as const
            ).map((opt) => {
              const active = demoMode === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDemoMode(opt.id)}
                  aria-pressed={active}
                  className="tap-target rounded-sm border px-3 py-1.5 text-xs font-semibold"
                  style={{
                    backgroundColor: active
                      ? "var(--ink-dark)"
                      : "var(--bg-white)",
                    color: active ? "var(--accent-gold-sand)" : "var(--ink-dark)",
                    borderColor: active
                      ? "var(--ink-dark)"
                      : "var(--line-light)",
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Billet collector style invitation gala */}
        <article
          className="ticket-sheet relative overflow-hidden rounded-sm border shadow-md"
          style={{
            backgroundColor: "var(--bg-white)",
            borderColor: isVip ? "var(--accent-gold-sand)" : "var(--line-light)",
            color: "var(--ink-dark)",
          }}
          aria-label={`Billet électronique ${baseTicket.code}`}
        >
          {/* En-tête gala du ticket */}
          <div
            data-surface="dark"
            className="gala-stage flex flex-col gap-4 px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8"
            style={{
              color: "var(--ink-light)",
            }}
          >
            <div>
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--accent-gold-sand)" }}
              >
                {EVENT_INFO.organizer} · Invitation officielle 2 jours
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
                {EVENT_INFO.title} · {EVENT_INFO.edition}
              </h1>
              <p
                className="mt-1 font-editorial text-xl italic"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {EVENT_INFO.theme} — {EVENT_INFO.slogan}
              </p>
            </div>

            <div className="shrink-0">
              <span
                className="inline-flex items-center gap-1.5 rounded-sm px-4 py-2 text-sm font-bold"
                style={{
                  backgroundColor: isVip
                    ? "var(--accent-gold-sand)"
                    : "var(--bg-greige)",
                  color: "var(--ink-dark)",
                }}
              >
                {isVip && <Crown className="h-4 w-4 shrink-0" aria-hidden="true" />}
                <span>{passLabel}</span>
                <span>·</span>
                <span className="tabular-nums">{formatFcfa(priceFcfa)}</span>
              </span>
            </div>
          </div>

          {/* Corps du billet : infos participant + détails */}
          <div className="grid grid-cols-1 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
            <div className="p-6 sm:p-8 min-w-0">
              <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--ink-dark-muted)" }}
                  >
                    Participant
                  </dt>
                  <dd className="mt-1 font-display text-xl font-bold">
                    {holderName}
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--ink-dark-muted)" }}
                  >
                    Référence ticket
                  </dt>
                  <dd className="mt-1 font-display text-xl font-bold tabular-nums">
                    {baseTicket.code}
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--ink-dark-muted)" }}
                  >
                    Dates de validité
                  </dt>
                  <dd className="mt-1 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                    <Calendar
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--accent-earth)" }}
                      aria-hidden="true"
                    />
                    <span>{EVENT_INFO.datesLong}</span>
                  </dd>
                </div>

                <div>
                  <dt
                    className="text-xs font-semibold"
                    style={{ color: "var(--ink-dark-muted)" }}
                  >
                    Lieux
                  </dt>
                  <dd className="mt-1 flex items-start gap-1.5 text-sm font-medium">
                    <MapPin
                      className="h-4 w-4 shrink-0 mt-0.5"
                      style={{ color: "var(--accent-earth)" }}
                      aria-hidden="true"
                    />
                    <span>ENSET &amp; Maison des Jeunes d’Agnivedji</span>
                  </dd>
                </div>
              </dl>

              <p
                className="mt-6 border-l-2 pl-3.5 py-1 text-sm font-medium"
                style={{
                  borderColor: "var(--accent-earth)",
                  color: "var(--ink-dark)",
                }}
              >
                Valable pour le <strong>Défilé (26 fév.)</strong> et la{" "}
                <strong>Fashion Night (27 fév. — Tenue traditionnelle)</strong>.
              </p>

              {/* État distinct Jour 1 / Jour 2 */}
              <div
                className="mt-6 border-t pt-5"
                style={{ borderColor: "var(--line-light)" }}
              >
                <h2
                  className="text-xs font-bold mb-3"
                  style={{ color: "var(--ink-dark-muted)" }}
                >
                  Suivi d’accès sur les deux journées
                </h2>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div
                    className="rounded-sm border p-3.5"
                    style={{
                      backgroundColor: "var(--bg-ivory)",
                      borderColor: day1UsedAt
                        ? "var(--state-warn)"
                        : "var(--state-valid)",
                    }}
                  >
                    <p className="text-xs font-semibold">
                      Jour 1 · Défilé (26 fév.)
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-sm font-bold">
                      {day1UsedAt ? (
                        <>
                          <Clock
                            className="h-4 w-4 shrink-0"
                            style={{ color: "var(--state-warn)" }}
                            aria-hidden="true"
                          />
                          <span style={{ color: "var(--state-warn)" }}>
                            Utilisé ({day1UsedAt})
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2
                            className="h-4 w-4 shrink-0"
                            style={{ color: "var(--state-valid)" }}
                            aria-hidden="true"
                          />
                          <span style={{ color: "var(--state-valid)" }}>
                            Valide — Non scanné
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div
                    className="rounded-sm border p-3.5"
                    style={{
                      backgroundColor: "var(--bg-ivory)",
                      borderColor: day2UsedAt
                        ? "var(--state-warn)"
                        : "var(--state-valid)",
                    }}
                  >
                    <p className="text-xs font-semibold">
                      Jour 2 · Fashion Night (27 fév.)
                    </p>
                    <div className="mt-1.5 flex items-center gap-2 text-sm font-bold">
                      {day2UsedAt ? (
                        <>
                          <Clock
                            className="h-4 w-4 shrink-0"
                            style={{ color: "var(--state-warn)" }}
                            aria-hidden="true"
                          />
                          <span style={{ color: "var(--state-warn)" }}>
                            Utilisé ({day2UsedAt})
                          </span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2
                            className="h-4 w-4 shrink-0"
                            style={{ color: "var(--state-valid)" }}
                            aria-hidden="true"
                          />
                          <span style={{ color: "var(--state-valid)" }}>
                            Valide — Non scanné
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Souche QR avec ligne pointillée et encoches latérales */}
            <div
              className="relative flex flex-col items-center justify-center border-t border-dashed p-6 sm:p-8 md:border-t-0 md:border-l"
              style={{
                borderColor: "rgba(20, 17, 15, 0.28)",
                backgroundColor: "var(--bg-ivory)",
              }}
            >
              <span
                aria-hidden="true"
                className="hidden md:block absolute -left-3 -top-3 h-6 w-6 rounded-full border"
                style={{
                  backgroundColor: "var(--bg-greige)",
                  borderColor: "var(--line-light)",
                }}
              />
              <span
                aria-hidden="true"
                className="hidden md:block absolute -left-3 -bottom-3 h-6 w-6 rounded-full border"
                style={{
                  backgroundColor: "var(--bg-greige)",
                  borderColor: "var(--line-light)",
                }}
              />

              <QrCodeSvg
                value={baseTicket.code}
                size={180}
                label={`QR Code de contrôle pour le billet ${baseTicket.code}`}
              />

              <p className="mt-4 text-center font-display text-base font-bold tabular-nums">
                {baseTicket.code}
              </p>
              <p
                className="mt-1 flex items-center justify-center gap-1.5 text-center text-xs"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Présentez ce QR Code à l’entrée</span>
              </p>
            </div>
          </div>
        </article>

        {/* Actions sous le billet */}
        <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <button
            type="button"
            onClick={() => window.print()}
            className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 text-base"
          >
            <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Télécharger / Imprimer le ticket (PDF)</span>
          </button>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/controle"
              className="btn-secondary-light inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm"
            >
              Tester dans le scanner (/controle)
            </Link>
            <Link
              href="/badge"
              className="btn-secondary-light inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm"
            >
              Créer mon badge « J’y serai »
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
