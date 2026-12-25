"use client";

import { useState } from "react";
import { Clock, MapPin, Sparkles, Ticket } from "lucide-react";
import { PROGRAM_ITEMS } from "@/data/mock-data";
import { EditorialVisual } from "./EditorialVisual";

export function ProgramSection() {
  const [mobileDay, setMobileDay] = useState<1 | 2>(1);

  const day1Items = PROGRAM_ITEMS.filter((item) => item.day === 1);
  const day2Items = PROGRAM_ITEMS.filter((item) => item.day === 2);

  return (
    <section
      id="programme"
      data-surface="light"
      className="border-b py-10 sm:py-14 lg:py-24"
      style={{
        backgroundColor: "var(--bg-ivory)",
        color: "var(--ink-dark)",
        borderColor: "var(--line-light)",
      }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--accent-earth)" }}
            >
              Programme officiel
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl leading-[1.06] font-bold tracking-tight">
              Deux actes, un seul pass
            </h2>
          </div>

          <p
            className="inline-flex items-center gap-2 border-b pb-1.5 text-xs sm:text-sm font-semibold"
            style={{
              borderColor: "var(--accent-forest)",
              color: "var(--accent-forest)",
            }}
          >
            <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Un même billet valide le Défilé et la Fashion Night</span>
          </p>
        </div>

        {/* Sélecteur d'acte tactile 1-pouce sur mobile (< lg) */}
        <div
          role="tablist"
          aria-label="Choisir la journée du programme"
          className="mt-6 grid grid-cols-2 gap-2 lg:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileDay === 1}
            onClick={() => setMobileDay(1)}
            className="tap-target rounded-sm border px-3 py-2.5 text-left transition-colors"
            style={{
              backgroundColor:
                mobileDay === 1 ? "var(--ink-dark)" : "var(--bg-white)",
              color:
                mobileDay === 1 ? "var(--accent-gold-sand)" : "var(--ink-dark)",
              borderColor:
                mobileDay === 1 ? "var(--ink-dark)" : "var(--line-light)",
            }}
          >
            <span className="block text-xs font-semibold opacity-80">
              Jour 1 · 26 fév.
            </span>
            <span className="block font-display text-sm font-bold">
              Expo &amp; Défilé
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={mobileDay === 2}
            onClick={() => setMobileDay(2)}
            className="tap-target rounded-sm border px-3 py-2.5 text-left transition-colors"
            style={{
              backgroundColor:
                mobileDay === 2 ? "var(--ink-dark)" : "var(--bg-white)",
              color:
                mobileDay === 2 ? "var(--accent-gold-sand)" : "var(--ink-dark)",
              borderColor:
                mobileDay === 2 ? "var(--ink-dark)" : "var(--line-light)",
            }}
          >
            <span className="block text-xs font-semibold opacity-80">
              Jour 2 · 27 fév.
            </span>
            <span className="block font-display text-sm font-bold">
              Fashion Night
            </span>
          </button>
        </div>

        <div className="mt-5 lg:mt-12 grid grid-cols-1 gap-8 lg:grid-cols-2">
          {/* Acte I — 26 février */}
          <article
            className={`${
              mobileDay === 1 ? "flex" : "hidden lg:flex"
            } flex-col justify-between rounded-sm border p-5 sm:p-8 lg:p-9`}
            style={{
              backgroundColor: "var(--bg-white)",
              borderColor: "var(--line-light)",
            }}
          >
            <div>
              <div
                className="flex items-start justify-between gap-4 border-b pb-5"
                style={{ borderColor: "var(--line-light)" }}
              >
                <div className="flex items-baseline gap-3 sm:gap-4">
                  <span
                    className="font-display text-4xl sm:text-6xl font-extrabold leading-none tabular-nums"
                    style={{ color: "var(--accent-earth)" }}
                  >
                    26
                  </span>
                  <div>
                    <p className="text-xs sm:text-sm font-semibold">
                      Février 2027 · Vendredi
                    </p>
                    <h3 className="mt-0.5 font-editorial text-xl sm:text-3xl italic font-semibold">
                      Exposition &amp; Grand Défilé
                    </h3>
                  </div>
                </div>
              </div>

              <div
                className="mt-5 divide-y"
                style={{ borderColor: "var(--line-light)" }}
              >
                {day1Items.map((item) => (
                  <div
                    key={item.id}
                    className="py-4 first:pt-0 last:pb-0"
                    style={{ borderColor: "var(--line-light)" }}
                  >
                    <div
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-semibold tabular-nums"
                      style={{ color: "var(--accent-forest)" }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.time}</span>
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5"
                        style={{ color: "var(--ink-dark-muted)" }}
                      >
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.venue}</span>
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-display text-lg sm:text-xl font-bold">
                      {item.title}
                    </h4>
                    <p
                      className="mt-1 text-sm sm:text-base"
                      style={{ color: "var(--ink-dark-muted)" }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 relative h-36 sm:h-44 w-full overflow-hidden rounded-sm img-outline-light">
              <EditorialVisual
                visualType="defile-textile"
                alt="Silhouette de défilé textile en tissage ocre et masque sculpté"
                imageFocus="50% 18%"
                sizes="(max-width: 1023px) 100vw, 560px"
              />
            </div>
          </article>

          {/* Acte II — 27 février : Fashion Night Gala */}
          <article
            data-surface="dark"
            className={`${
              mobileDay === 2 ? "flex" : "hidden lg:flex"
            } gala-stage flex-col justify-between rounded-sm border p-5 sm:p-8 lg:p-9`}
            style={{
              color: "var(--ink-light)",
              borderColor: "var(--line-gold)",
            }}
          >
            <div>
              <div
                className="flex flex-wrap items-start justify-between gap-3 border-b pb-5"
                style={{ borderColor: "var(--line-dark)" }}
              >
                <div className="flex items-baseline gap-3 sm:gap-4">
                  <span
                    className="font-display text-4xl sm:text-6xl font-extrabold leading-none tabular-nums"
                    style={{ color: "var(--accent-gold-sand)" }}
                  >
                    27
                  </span>
                  <div>
                    <p
                      className="text-xs sm:text-sm font-semibold"
                      style={{ color: "var(--ink-light-muted)" }}
                    >
                      Février 2027 · Samedi
                    </p>
                    <h3 className="mt-0.5 font-editorial text-xl sm:text-3xl italic font-semibold">
                      Fashion Night Gala
                    </h3>
                  </div>
                </div>

                <span
                  className="inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-xs font-bold"
                  style={{
                    backgroundColor: "var(--accent-gold-sand)",
                    color: "var(--ink-dark)",
                  }}
                >
                  <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Tenue traditionnelle</span>
                </span>
              </div>

              <div className="mt-5 space-y-4">
                {day2Items.map((item) => (
                  <div key={item.id}>
                    <div
                      className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs sm:text-sm font-semibold tabular-nums"
                      style={{ color: "var(--accent-gold-sand)" }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.time}</span>
                      </span>
                      <span
                        className="inline-flex items-center gap-1.5"
                        style={{ color: "var(--ink-light-muted)" }}
                      >
                        <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span>{item.venue}</span>
                      </span>
                    </div>
                    <h4 className="mt-1.5 font-display text-lg sm:text-xl font-bold">
                      {item.title}
                    </h4>
                    <p
                      className="mt-1 text-sm sm:text-base"
                      style={{ color: "var(--ink-light-muted)" }}
                    >
                      {item.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 space-y-3">
              <div className="relative h-44 sm:h-56 w-full overflow-hidden rounded-sm img-outline-dark">
                <EditorialVisual
                  visualType="gala"
                  alt="Soirée Fashion Night en tenue traditionnelle sous les projecteurs dorés"
                  imageFocus="50% 22%"
                  sizes="(max-width: 1023px) 100vw, 560px"
                />
              </div>

              <p
                className="text-xs sm:text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                <strong style={{ color: "var(--ink-light)" }}>
                  Contrôle à l’entrée :
                </strong>{" "}
                chaque billet QR est scanné séparément le 26 février et le 27 février.
              </p>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
