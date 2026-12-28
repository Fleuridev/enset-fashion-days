"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import QRCode from "qrcode";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Crown,
  Download,
  MapPin,
  Printer,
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

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

function loadCanvasImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

interface TicketPreviewClientProps {
  codeParam: string;
}

type DemoDayMode = "unused" | "day1" | "both";

interface ApiTicketData {
  code: string;
  qrToken: string;
  holderFirstName: string;
  holderLastName: string;
  passType: PassCategory;
  amountFcfa: number;
  orderRef: string;
  orderStatus: string;
  isValid: boolean;
  day1UsedAt: string | null;
  day2UsedAt: string | null;
  isDemoFallback: boolean;
}

function formatIsoDay(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("fr-FR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function TicketPreviewClient({ codeParam }: TicketPreviewClientProps) {
  const searchParams = useSearchParams();
  const normalizedCode = decodeURIComponent(codeParam);
  const isDemoRoute = normalizedCode.toLowerCase() === "demo";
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
  const [downloadingImage, setDownloadingImage] = useState(false);
  const [apiTicket, setApiTicket] = useState<ApiTicketData | null>(null);
  const [loadingTicket, setLoadingTicket] = useState(!isDemoRoute && !DEMO_TICKETS[normalizedCode]);
  const [notFoundError, setNotFoundError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const res = await fetch(
          `/api/tickets/${encodeURIComponent(normalizedCode)}`,
          { cache: "no-store" }
        );
        if (cancelled) return;
        if (res.status === 404) {
          setNotFoundError(true);
          return;
        }
        if (res.ok) {
          const data = (await res.json()) as { ticket?: ApiTicketData };
          if (data.ticket) {
            setApiTicket(data.ticket);
            setNotFoundError(false);
          }
        }
      } catch {
        // Garde le repli démo sur /ticket/demo si hors ligne
      } finally {
        if (!cancelled) setLoadingTicket(false);
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [normalizedCode]);

  const effectiveCode = apiTicket?.code ?? baseTicket.code;
  const qrPayloadValue = apiTicket?.qrToken ?? effectiveCode;

  const passType: PassCategory =
    passOverride === "standard" || passOverride === "vip"
      ? passOverride
      : apiTicket?.passType ?? baseTicket.passType;

  const isVip = passType === "vip";
  const passLabel = isVip ? "Pass VIP" : "Pass Standard";
  const priceFcfa = apiTicket?.amountFcfa ?? (isVip ? 5000 : 2000);
  const holderName =
    holderOverride && holderOverride.trim().length > 0
      ? holderOverride.trim()
      : apiTicket
      ? `${apiTicket.holderFirstName} ${apiTicket.holderLastName}`
      : `${baseTicket.holderFirstName} ${baseTicket.holderLastName}`;

  const useSimulator = isDemoRoute || apiTicket?.isDemoFallback === true;

  const day1UsedAt = useSimulator
    ? demoMode === "day1" || demoMode === "both"
      ? baseTicket.day1UsedAt ?? "26 fév. 2027 · 19:12"
      : null
    : formatIsoDay(apiTicket?.day1UsedAt ?? null);

  const day2UsedAt = useSimulator
    ? demoMode === "both"
      ? baseTicket.day2UsedAt ?? "27 fév. 2027 · 19:35"
      : null
    : formatIsoDay(apiTicket?.day2UsedAt ?? null);

  const handleDownloadQuittancePng = async () => {
    if (downloadingImage) return;
    setDownloadingImage(true);
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 1200;
      canvas.height = 700;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Fond texturé avec l'image officielle envoyée par l'équipe + voile d'édition
      ctx.fillStyle = "#f7f2ea";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const bgImg = await loadCanvasImage(
        `${BASE_PATH}/images/hero-cosmogonie-couleur.jpg`
      );
      if (bgImg) {
        ctx.save();
        ctx.globalAlpha = 0.14;
        const scale = Math.max(
          canvas.width / bgImg.width,
          canvas.height / bgImg.height
        );
        const w = bgImg.width * scale;
        const h = bgImg.height * scale;
        ctx.drawImage(bgImg, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
        ctx.restore();
      }

      // Bandeau supérieur obsidienne gala
      ctx.fillStyle = "#090807";
      ctx.fillRect(0, 0, canvas.width, 170);

      if (bgImg) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, 170);
        ctx.clip();
        ctx.globalAlpha = 0.2;
        const scale = Math.max(canvas.width / bgImg.width, 400 / bgImg.height);
        const w = bgImg.width * scale;
        const h = bgImg.height * scale;
        ctx.drawImage(bgImg, canvas.width - w * 0.72, -40, w, h);
        ctx.restore();
      }

      ctx.strokeStyle = "#d8b77e";
      ctx.lineWidth = 3;
      ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

      ctx.fillStyle = "#d8b77e";
      ctx.font = "600 18px sans-serif";
      ctx.fillText(
        "FILIÈRE MM-V · ENSET LOKOSSA · QUITTANCE BILLET 2 JOURS",
        48,
        58
      );

      ctx.fillStyle = "#f7f2ea";
      ctx.font = "800 42px sans-serif";
      ctx.fillText("ENSET FASHION DAYS · TOME 1", 48, 108);

      ctx.fillStyle = "#c9beb0";
      ctx.font = "italic 24px Georgia, serif";
      ctx.fillText("Cosmogonie Noir — « L’Afrique n’est pas un costume »", 48, 144);

      // Badge Pass droite du bandeau
      ctx.fillStyle = isVip ? "#d8b77e" : "#eae0d2";
      ctx.fillRect(885, 62, 265, 58);
      ctx.fillStyle = "#14110f";
      ctx.font = "700 22px sans-serif";
      ctx.fillText(`${passLabel} · ${formatFcfa(priceFcfa)}`, 908, 98);

      // Corps gauche : informations quittance
      const drawField = (label: string, val: string, x: number, y: number) => {
        ctx.fillStyle = "#564c44";
        ctx.font = "600 16px sans-serif";
        ctx.fillText(label, x, y);
        ctx.fillStyle = "#14110f";
        ctx.font = "700 25px sans-serif";
        ctx.fillText(val, x, y + 32);
      };

      drawField("Participant", holderName.slice(0, 28), 52, 232);
      drawField("Référence billet", effectiveCode, 450, 232);
      drawField("Dates de validité", EVENT_INFO.datesLong, 52, 330);
      drawField("Lieu", "À confirmer (Lokossa)", 450, 330);

      ctx.fillStyle = "#723e20";
      ctx.fillRect(52, 410, 4, 46);
      ctx.fillStyle = "#14110f";
      ctx.font = "600 19px sans-serif";
      ctx.fillText(
        "Valable pour le Défilé (26 fév.) et la Fashion Night (27 fév. — Tenue traditionnelle).",
        70,
        439
      );

      // Cartouches Jour 1 / Jour 2
      const drawDayStatus = (
        title: string,
        used: string | null,
        x: number,
        y: number
      ) => {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x, y, 345, 92);
        ctx.strokeStyle = used ? "#945611" : "#1a6342";
        ctx.lineWidth = 2;
        ctx.strokeRect(x, y, 345, 92);
        ctx.fillStyle = "#564c44";
        ctx.font = "600 16px sans-serif";
        ctx.fillText(title, x + 18, y + 30);
        ctx.fillStyle = used ? "#945611" : "#1a6342";
        ctx.font = "700 19px sans-serif";
        ctx.fillText(
          used ? `Utilisé (${used})` : "Valide — Non scanné",
          x + 18,
          y + 64
        );
      };

      drawDayStatus("Jour 1 · Défilé (26 fév.)", day1UsedAt, 52, 502);
      drawDayStatus("Jour 2 · Fashion Night (27 fév.)", day2UsedAt, 418, 502);

      // Ligne pointillée verticale + souche QR droite
      ctx.save();
      ctx.setLineDash([8, 8]);
      ctx.strokeStyle = "rgba(20, 17, 15, 0.35)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(820, 185);
      ctx.lineTo(820, 675);
      ctx.stroke();
      ctx.restore();

      const qr = QRCode.create(qrPayloadValue, { errorCorrectionLevel: "M" });
      const modules = qr.modules.size;
      const qrBox = 240;
      const pad = 14;
      const qrX = 890;
      const qrY = 238;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(qrX - pad, qrY - pad, qrBox + pad * 2, qrBox + pad * 2);
      ctx.strokeStyle = "rgba(20, 17, 15, 0.2)";
      ctx.lineWidth = 2;
      ctx.strokeRect(qrX - pad, qrY - pad, qrBox + pad * 2, qrBox + pad * 2);

      const cellSize = qrBox / modules;
      ctx.fillStyle = "#090807";
      for (let r = 0; r < modules; r += 1) {
        for (let c = 0; c < modules; c += 1) {
          if (qr.modules.get(r, c)) {
            ctx.fillRect(
              qrX + c * cellSize,
              qrY + r * cellSize,
              Math.ceil(cellSize),
              Math.ceil(cellSize)
            );
          }
        }
      }

      ctx.fillStyle = "#14110f";
      ctx.font = "800 22px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(effectiveCode, qrX + qrBox / 2, 535);
      ctx.fillStyle = "#564c44";
      ctx.font = "500 16px sans-serif";
      ctx.fillText("Présentez ce QR Code à l’entrée", qrX + qrBox / 2, 566);
      ctx.textAlign = "left";

      ctx.fillStyle = "#564c44";
      ctx.font = "500 15px sans-serif";
      ctx.fillText(
        "ENSET Fashion Days · Quittance électronique 1 page · Infoline +229 01 52 51 54 56",
        52,
        645
      );

      const link = document.createElement("a");
      link.download = `quittance-${effectiveCode.toLowerCase()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
    } finally {
      setDownloadingImage(false);
    }
  };

  if (loadingTicket) {
    return (
      <div
        data-surface="light"
        className="py-16 text-center text-base"
        style={{ backgroundColor: "var(--bg-greige)", color: "var(--ink-dark)" }}
      >
        Chargement du billet {normalizedCode}…
      </div>
    );
  }

  if (notFoundError && !isDemoRoute) {
    return (
      <div
        data-surface="light"
        className="py-14"
        style={{ backgroundColor: "var(--bg-greige)", color: "var(--ink-dark)" }}
      >
        <div className="mx-auto max-w-[680px] px-4 sm:px-6 text-center">
          <p className="font-display text-2xl font-bold">Billet introuvable</p>
          <p className="mt-2 text-sm" style={{ color: "var(--ink-dark-muted)" }}>
            La référence « {normalizedCode} » ne correspond à aucun billet émis en base.
          </p>
          <Link
            href="/ticket/retrouver"
            className="btn-primary-light mt-5 inline-flex items-center justify-center rounded-sm px-5 py-2.5 text-sm"
          >
            Rechercher mon ticket
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div
      data-surface="light"
      className="ticket-print-wrap py-10 sm:py-14"
      style={{
        backgroundColor: "var(--bg-greige)",
        color: "var(--ink-dark)",
      }}
    >
      <div className="mx-auto max-w-[860px] px-4 sm:px-6">
        {/* Navigation & barre de simulation (uniquement en mode démo) */}
        <div className="no-print mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/#billetterie"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à la billetterie</span>
          </Link>

          {useSimulator && (
            <div className="flex flex-wrap items-center gap-2">
              <span
                className="text-xs font-semibold"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                État du billet (démo) :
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
          )}
        </div>

        {/* Billet / Quittance collector 1 page avec fond visuel discret */}
        <article
          className="ticket-sheet relative overflow-hidden rounded-sm border shadow-md"
          style={{
            backgroundColor: "var(--bg-white)",
            borderColor: isVip ? "var(--accent-gold-sand)" : "var(--line-light)",
            color: "var(--ink-dark)",
          }}
          aria-label={`Billet électronique ${effectiveCode}`}
        >
          {/* Image envoyée en fond discret sous la quittance */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-[0.07]"
            style={{
              backgroundImage: `url("${BASE_PATH}/images/hero-cosmogonie-couleur.jpg")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          />

          {/* En-tête gala du ticket */}
          <div
            data-surface="dark"
            className="gala-stage relative flex flex-col gap-4 px-6 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-8"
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
          <div className="relative grid grid-cols-1 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)] print:grid-cols-[minmax(0,1.3fr)_minmax(0,0.9fr)]">
            <div className="ticket-body-pad p-6 sm:p-8 min-w-0">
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
                    {effectiveCode}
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
                    Lieu
                  </dt>
                  <dd className="mt-1 flex items-start gap-1.5 text-sm font-medium">
                    <MapPin
                      className="h-4 w-4 shrink-0 mt-0.5"
                      style={{ color: "var(--accent-earth)" }}
                      aria-hidden="true"
                    />
                    <span>À confirmer (Lokossa)</span>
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
              className="ticket-body-pad relative flex flex-col items-center justify-center border-t border-dashed p-6 sm:p-8 md:border-t-0 md:border-l print:border-t-0 print:border-l"
              style={{
                borderColor: "rgba(20, 17, 15, 0.28)",
                backgroundColor: "rgba(247, 242, 234, 0.9)",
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
                value={qrPayloadValue}
                size={180}
                label={`QR Code de contrôle pour le billet ${effectiveCode}`}
              />

              <p className="mt-4 text-center font-display text-base font-bold tabular-nums">
                {effectiveCode}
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
        <div className="no-print mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
          <div className="flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
            <button
              type="button"
              onClick={handleDownloadQuittancePng}
              disabled={downloadingImage}
              className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm sm:text-base"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {downloadingImage
                  ? "Génération en cours…"
                  : "Télécharger la quittance (PNG · 1 page)"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => window.print()}
              className="btn-secondary-light inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm"
            >
              <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Imprimer / PDF (1 feuille)</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/ticket/retrouver"
              className="btn-secondary-light inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm"
            >
              Retrouver un autre billet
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
