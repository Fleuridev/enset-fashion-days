"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { EVENT_INFO } from "@/data/mock-data";
import { EditorialVisual } from "./EditorialVisual";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeTimeLeft(): TimeLeft {
  const target = new Date(EVENT_INFO.targetIsoDate).getTime();
  const diff = Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
}

const RIBBON_ITEMS = [
  "Cosmogonie Noir",
  "26 février : Exposition & Grand Défilé",
  "27 février : Fashion Night",
  "Dress code : Tenue traditionnelle",
  "Filière MM-V · ENSET Lokossa",
];

export function AboutSection() {
  const [timeLeft, setTimeLeft] = useState<TimeLeft | null>(null);
  const [ribbonPaused, setRibbonPaused] = useState(false);

  useEffect(() => {
    const initId = window.setTimeout(() => {
      setTimeLeft(computeTimeLeft());
    }, 0);
    const id = window.setInterval(() => {
      setTimeLeft(computeTimeLeft());
    }, 1000);
    return () => {
      window.clearTimeout(initId);
      window.clearInterval(id);
    };
  }, []);

  const cells = [
    { label: "Jours", value: timeLeft ? String(timeLeft.days).padStart(2, "0") : "--" },
    { label: "Heures", value: timeLeft ? String(timeLeft.hours).padStart(2, "0") : "--" },
    { label: "Min", value: timeLeft ? String(timeLeft.minutes).padStart(2, "0") : "--" },
    { label: "Sec", value: timeLeft ? String(timeLeft.seconds).padStart(2, "0") : "--" },
  ];

  return (
    <>
      {/* Ruban festif & éditorial avec contrôle pause (WCAG 2.2.2) */}
      <div
        className="border-b py-2.5 overflow-hidden"
        style={{
          backgroundColor: "var(--bg-charcoal)",
          borderColor: "var(--line-dark)",
          color: "var(--accent-gold-sand)",
        }}
      >
        <div className="mx-auto flex max-w-[1240px] items-center gap-3 px-4 sm:px-6">
          <div className="min-w-0 flex-1 overflow-hidden">
            <div className="gala-marquee-track" data-paused={ribbonPaused}>
              {[0, 1].map((dup) => (
                <div
                  key={dup}
                  aria-hidden={dup === 1}
                  className="flex shrink-0 items-center gap-8 pr-8 text-sm"
                >
                  {RIBBON_ITEMS.map((item) => (
                    <span
                      key={`${dup}-${item}`}
                      className="font-editorial italic text-sm sm:text-base whitespace-nowrap"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setRibbonPaused((prev) => !prev)}
            aria-pressed={ribbonPaused}
            aria-label={
              ribbonPaused
                ? "Reprendre le défilement du bandeau"
                : "Mettre en pause le défilement du bandeau"
            }
            className="tap-target inline-flex items-center justify-center rounded-sm border px-2.5 shrink-0"
            style={{
              borderColor: "var(--line-dark)",
              color: "var(--ink-light-muted)",
              backgroundColor: "var(--bg-obsidian)",
            }}
          >
            {ribbonPaused ? (
              <Play className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <section
        id="a-propos"
        data-surface="light"
        className="border-b py-10 sm:py-14 lg:py-24"
        style={{
          backgroundColor: "var(--bg-greige)",
          color: "var(--ink-dark)",
          borderColor: "var(--line-light)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <figure className="mx-auto w-full lg:max-w-[420px]">
              <div
                className="relative h-[230px] sm:h-[300px] lg:h-auto lg:aspect-[3/4] w-full overflow-hidden rounded-sm img-outline-light"
                style={{ backgroundColor: "var(--bg-ivory)" }}
              >
                <EditorialVisual
                  visualType="photo-bw"
                  alt="Tirage monochrome Cosmogonie Noir mettant en relief le coton tissé et les ornements"
                  imageFocus="50% 34%"
                  sizes="(max-width: 1023px) 100vw, 420px"
                />
              </div>
              <figcaption
                className="mt-2.5 text-xs sm:text-sm font-medium"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Direction artistique Tome 1 — Matières brutes et identité contemporaine.
              </figcaption>
            </figure>

            <div className="min-w-0">
              <p
                className="text-sm font-semibold"
                style={{ color: "var(--accent-earth)" }}
              >
                Manifeste · Tome 1
              </p>

              <h2 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl leading-[1.06] font-bold tracking-tight">
                Le vêtement comme langage, mémoire et avenir
              </h2>

              <blockquote
                className="mt-4 lg:mt-6 border-l-2 pl-4 lg:pl-5 font-editorial text-xl sm:text-2xl lg:text-3xl italic leading-snug"
                style={{
                  borderColor: "var(--accent-earth)",
                  color: "var(--ink-dark)",
                }}
              >
                « L’Afrique n’est pas un costume. »
              </blockquote>

              <div
                className="mt-4 lg:mt-6 space-y-3 text-sm sm:text-base prose-measure"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                <p>
                  Initié par la filière <strong style={{ color: "var(--ink-dark)" }}>MM-V de l’ENSET Lokossa</strong>, ENSET Fashion Days réunit créateurs émergents, maîtres tisserands et amateurs d’art autour d’une mode qui s’affirme sans folklore figé.
                </p>
                <p>
                  De l’exposition diurne à l’ENSET jusqu’aux lumières du podium et de la Fashion Night à la Maison des Jeunes d’Agnivedji, chaque pièce raconte un savoir-faire vivant.
                </p>
              </div>

              {/* Compte à rebours architectural par filets */}
              <div
                className="mt-6 lg:mt-9 border-t border-b py-4 lg:py-5"
                style={{ borderColor: "var(--line-light)" }}
              >
                <p
                  className="text-xs sm:text-sm font-semibold mb-3"
                  style={{ color: "var(--ink-dark-muted)" }}
                >
                  Ouverture officielle — {EVENT_INFO.datesLong}
                </p>
                <div
                  className="grid grid-cols-4 divide-x"
                  style={{ borderColor: "var(--line-light)" }}
                >
                  {cells.map((cell) => (
                    <div
                      key={cell.label}
                      className="px-2 sm:px-4 first:pl-0 text-left"
                      style={{ borderColor: "var(--line-light)" }}
                    >
                      <div className="font-display text-2xl sm:text-4xl lg:text-5xl font-extrabold tabular-nums leading-none">
                        {cell.value}
                      </div>
                      <div
                        className="mt-1 text-xs sm:text-sm font-medium"
                        style={{ color: "var(--ink-dark-muted)" }}
                      >
                        {cell.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
