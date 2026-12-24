"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, Shield } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { EVENT_INFO } from "@/data/mock-data";

export default function BadgePage() {
  const [participantName, setParticipantName] = useState("Nadia Agossou");
  const [roleTag, setRoleTag] = useState<"Invité(e)" | "Créateur / Modèle" | "Filière MM-V">(
    "Invité(e)"
  );

  const handleDownloadBadge = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 900;
    canvas.height = 1125;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#0d0b0a";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#d4b483";
    ctx.lineWidth = 4;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    ctx.fillStyle = "#d4b483";
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText("ENSET FASHION DAYS · TOME 1", 90, 140);

    ctx.fillStyle = "#f7f3ec";
    ctx.font = "italic 600 54px Georgia, serif";
    ctx.fillText("COSMOGONIE NOIR", 90, 220);

    ctx.fillStyle = "#c8bfb2";
    ctx.font = "400 26px sans-serif";
    ctx.fillText("« L’Afrique n’est pas un costume »", 90, 272);

    ctx.fillStyle = "#ebe3d6";
    ctx.fillRect(90, 360, canvas.width - 180, 340);

    ctx.fillStyle = "#1e4d3a";
    ctx.font = "700 32px sans-serif";
    ctx.fillText("J’Y SERAI !", 130, 440);

    ctx.fillStyle = "#161210";
    ctx.font = "700 50px Georgia, serif";
    ctx.fillText((participantName.trim() || "Participant").slice(0, 24), 130, 540);

    ctx.fillStyle = "#6e3f24";
    ctx.font = "600 28px sans-serif";
    ctx.fillText(roleTag, 130, 610);

    ctx.fillStyle = "#f7f3ec";
    ctx.font = "600 30px sans-serif";
    ctx.fillText("26 & 27 février 2027 · Lokossa", 90, 820);

    ctx.fillStyle = "#c8bfb2";
    ctx.font = "400 24px sans-serif";
    ctx.fillText("Exposition ENSET & Maison des Jeunes d’Agnivedji", 90, 875);
    ctx.fillText("Filière MM-V · ENSET Lokossa", 90, 960);

    const link = document.createElement("a");
    link.download = "badge-enset-fashion-days-tome1.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        data-surface="light"
        className="flex-1 py-12 sm:py-16"
        style={{
          backgroundColor: "var(--bg-greige)",
          color: "var(--ink-dark)",
        }}
      >
        <div className="mx-auto max-w-[960px] px-4 sm:px-6">
          <Link
            href="/#billetterie"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à la billetterie</span>
          </Link>

          <div className="mt-4 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:items-start">
            <div
              className="rounded-sm border p-6"
              style={{
                backgroundColor: "var(--bg-ivory)",
                borderColor: "var(--line-light)",
              }}
            >
              <h1 className="font-display text-3xl sm:text-4xl font-semibold">
                Créer mon badge « J’y serai »
              </h1>
              <p
                className="mt-2 text-base"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Personnalisez une vignette prête pour WhatsApp ou vos statuts, sans exposer votre QR Code privé.
              </p>

              <div className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="badge-name"
                    className="block text-sm font-semibold"
                  >
                    Nom affiché sur le badge
                  </label>
                  <input
                    id="badge-name"
                    type="text"
                    value={participantName}
                    onChange={(e) => setParticipantName(e.target.value)}
                    maxLength={32}
                    className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>

                <div>
                  <p className="text-sm font-semibold">Mention</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {(
                      ["Invité(e)", "Créateur / Modèle", "Filière MM-V"] as const
                    ).map((tag) => {
                      const active = roleTag === tag;
                      return (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => setRoleTag(tag)}
                          aria-pressed={active}
                          className="tap-target rounded-sm border px-3.5 py-2 text-sm font-medium"
                          style={{
                            backgroundColor: active
                              ? "var(--accent-forest)"
                              : "var(--bg-white)",
                            color: active
                              ? "var(--bg-white)"
                              : "var(--ink-dark)",
                            borderColor: active
                              ? "var(--accent-forest)"
                              : "var(--line-light)",
                          }}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div
                  className="flex items-start gap-2 rounded-sm border p-3.5 text-xs sm:text-sm"
                  style={{
                    backgroundColor: "var(--bg-white)",
                    borderColor: "var(--line-light)",
                    color: "var(--ink-dark-muted)",
                  }}
                >
                  <Shield className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>
                    Pour votre sécurité, ce visuel de partage ne contient ni référence de billet ni QR Code.
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadBadge}
                  className="btn-primary-light inline-flex w-full items-center justify-center gap-2 rounded-sm px-5 py-3 text-base"
                >
                  <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Télécharger le badge (PNG)</span>
                </button>
              </div>
            </div>

            {/* Aperçu visuel du badge */}
            <div
              data-surface="dark"
              className="mx-auto w-full max-w-sm rounded-sm border p-6 sm:p-8"
              style={{
                backgroundColor: "var(--bg-obsidian)",
                borderColor: "var(--accent-gold-sand)",
                color: "var(--ink-light)",
              }}
              aria-label="Aperçu du badge de partage"
            >
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--accent-gold-sand)" }}
              >
                {EVENT_INFO.title} · {EVENT_INFO.edition}
              </p>
              <p className="mt-1 font-display text-2xl italic font-semibold">
                {EVENT_INFO.theme}
              </p>
              <p
                className="text-xs"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {EVENT_INFO.slogan}
              </p>

              <div
                className="my-6 rounded-sm p-5"
                style={{
                  backgroundColor: "var(--bg-greige)",
                  color: "var(--ink-dark)",
                }}
              >
                <span
                  className="inline-block rounded-sm px-2.5 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--accent-forest)",
                    color: "var(--bg-white)",
                  }}
                >
                  J’y serai !
                </span>
                <p className="mt-3 font-display text-3xl font-semibold break-words">
                  {participantName.trim() || "Participant"}
                </p>
                <p
                  className="mt-1 text-sm font-semibold"
                  style={{ color: "var(--accent-earth)" }}
                >
                  {roleTag}
                </p>
              </div>

              <p className="text-sm font-semibold tabular-nums">
                {EVENT_INFO.datesShort}
              </p>
              <p
                className="mt-1 text-xs"
                style={{ color: "var(--ink-light-muted)" }}
              >
                Exposition ENSET &amp; Maison des Jeunes d’Agnivedji
              </p>
            </div>
          </div>
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
