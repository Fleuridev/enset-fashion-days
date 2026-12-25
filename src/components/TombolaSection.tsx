import Link from "next/link";
import { ArrowRight, Crown, Sparkles, Ticket } from "lucide-react";
import { TOMBOLA_OPTIONS, formatFcfa } from "@/data/mock-data";

export function TombolaSection() {
  return (
    <section
      id="tombola"
      data-surface="dark"
      className="gala-stage border-b py-10 sm:py-16 lg:py-24"
      style={{
        color: "var(--ink-light)",
        borderColor: "var(--line-dark)",
      }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p
              className="inline-flex items-center gap-2 text-sm font-semibold"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Tirage gagnant officiel · Tome 1</span>
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl leading-[1.06] font-bold tracking-tight">
              Tentez de gagner votre Pass Standard ou VIP
            </h2>
            <p
              className="mt-2.5 font-editorial text-lg sm:text-2xl italic"
              style={{ color: "var(--ink-light-muted)" }}
            >
              Deux formules accessibles par Mobile Money pour rejoindre la soirée à partir de 200 FCFA.
            </p>
          </div>

          <Link
            href="/tombola"
            className="btn-primary-dark hidden sm:inline-flex items-center justify-center gap-2 rounded-sm px-7 py-3.5 text-base shrink-0 shadow-lg"
          >
            <span>Participer au tirage gagnant</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-7 lg:mt-11 grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-2">
          {TOMBOLA_OPTIONS.map((option) => {
            const isPremium = option.id === "premium";

            return (
              <article
                key={option.id}
                className="flex flex-col justify-between rounded-sm border p-5 sm:p-8"
                style={{
                  backgroundColor: isPremium
                    ? "rgba(216, 183, 126, 0.08)"
                    : "var(--bg-charcoal)",
                  borderColor: isPremium
                    ? "var(--line-gold)"
                    : "var(--line-dark)",
                }}
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p
                        className="font-editorial text-sm sm:text-base italic"
                        style={{
                          color: isPremium
                            ? "var(--accent-gold-sand)"
                            : "var(--ink-light-muted)",
                        }}
                      >
                        {option.subtitle}
                      </p>
                      <h3 className="mt-0.5 font-display text-xl sm:text-3xl font-bold">
                        {option.name}
                      </h3>
                    </div>

                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-sm border shrink-0"
                      style={{
                        borderColor: isPremium
                          ? "var(--line-gold)"
                          : "var(--line-dark)",
                        backgroundColor: "var(--bg-obsidian)",
                        color: isPremium
                          ? "var(--accent-gold-sand)"
                          : "var(--ink-light)",
                      }}
                      aria-hidden="true"
                    >
                      {isPremium ? (
                        <Crown className="h-5 w-5" />
                      ) : (
                        <Ticket className="h-5 w-5" />
                      )}
                    </span>
                  </div>

                  <p
                    className="mt-3 sm:mt-5 text-2xl sm:text-4xl font-extrabold tabular-nums"
                    style={{
                      color: isPremium
                        ? "var(--accent-gold-sand)"
                        : "var(--ink-light)",
                    }}
                  >
                    {formatFcfa(option.priceFcfa)}
                    <span
                      className="ml-2 text-xs sm:text-sm font-medium"
                      style={{ color: "var(--ink-light-muted)" }}
                    >
                      / ticket de tirage
                    </span>
                  </p>

                  <p
                    className="mt-2.5 sm:mt-4 text-sm sm:text-base prose-measure"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    {option.description}
                  </p>
                </div>

                <div
                  className="mt-5 sm:mt-7 flex flex-col gap-3 border-t pt-4 sm:flex-row sm:items-center sm:justify-between"
                  style={{ borderColor: "var(--line-dark)" }}
                >
                  <span
                    className="text-xs sm:text-sm font-bold tabular-nums"
                    style={{
                      color: isPremium
                        ? "var(--accent-gold-sand)"
                        : "var(--ink-light)",
                    }}
                  >
                    {option.prizeLabel}
                  </span>

                  <Link
                    href={`/tombola?formule=${option.id}`}
                    className={
                      isPremium
                        ? "btn-primary-dark inline-flex items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm shrink-0"
                        : "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-6 py-3 text-sm font-bold shrink-0"
                    }
                    style={
                      isPremium
                        ? undefined
                        : {
                            backgroundColor: "var(--bg-ivory)",
                            color: "var(--ink-dark)",
                          }
                    }
                  >
                    <span>Jouer ({formatFcfa(option.priceFcfa)})</span>
                    <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
