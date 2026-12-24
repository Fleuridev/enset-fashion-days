import Link from "next/link";
import { Calendar, MapPin, Sparkles, Ticket } from "lucide-react";
import { EVENT_INFO } from "@/data/mock-data";
import { EditorialVisual } from "./EditorialVisual";

export function HeroSection() {
  return (
    <section
      id="hero"
      className="gala-stage relative overflow-hidden border-b"
      style={{ borderColor: "var(--line-dark)" }}
    >
      {/* Toile de fond photo plein écran sur mobile (< lg), masquée sur desktop */}
      <div className="lg:hidden absolute inset-0">
        <EditorialVisual
          visualType="runway"
          alt=""
          imageFocus="50% 15%"
          priority
          sizes="100vw"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(9,8,7,0.2) 0%, rgba(9,8,7,0.34) 36%, rgba(9,8,7,0.88) 64%, rgba(9,8,7,0.98) 100%)",
          }}
        />
      </div>

      {/* Vignette silhouette officielle en haut à droite sur mobile */}
      <div
        className="lg:hidden absolute top-4 right-4 z-10 w-[84px] aspect-[3/4] overflow-hidden rounded-sm border shadow-xl"
        style={{
          borderColor: "var(--line-gold)",
          backgroundColor: "var(--bg-obsidian)",
        }}
      >
        <EditorialVisual
          visualType="photo-color"
          alt="Silhouette Cosmogonie Noir au tambour traditionnel"
          imageFocus="50% 25%"
          sizes="84px"
        />
      </div>

      <div className="relative z-10 mx-auto max-w-[1240px] px-4 sm:px-6 lg:py-6">
        <div className="grid min-h-[calc(100dvh-60px)] lg:min-h-0 grid-cols-1 items-end lg:items-center gap-4 pt-36 pb-6 lg:py-0 lg:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] lg:gap-10">
          {/* Typographie monumentale + CTA dans la Thumb Zone sur mobile, colonne gauche sur desktop */}
          <div className="min-w-0 flex flex-col justify-center">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-2.5 lg:mb-3">
              <span
                className="inline-flex items-center gap-1.5 rounded-sm border px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-semibold"
                style={{
                  borderColor: "var(--line-gold)",
                  color: "var(--accent-gold-sand)",
                  backgroundColor: "rgba(9, 8, 7, 0.72)",
                }}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{EVENT_INFO.edition} · Gala &amp; Défilé</span>
              </span>
              <span
                className="text-xs sm:text-sm font-medium"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {EVENT_INFO.organizer}
              </span>
            </div>

            <h1
              className="font-display text-[2.15rem] leading-[0.96] sm:text-5xl lg:text-[2.95rem] xl:text-[3.4rem] lg:leading-[0.98] font-extrabold tracking-tight"
              style={{ color: "var(--ink-light)" }}
            >
              ENSET FASHION DAYS
            </h1>

            <p
              className="mt-2 lg:mt-2.5 font-editorial text-xl sm:text-2xl lg:text-[1.65rem] leading-[1.15] italic font-medium"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              Cosmogonie Noir — « L’Afrique n’est pas un costume »
            </p>

            <p
              className="hidden sm:block mt-2.5 lg:mt-3 text-sm sm:text-base prose-measure"
              style={{ color: "var(--ink-light-muted)" }}
            >
              Deux journées d’exposition textile, de défilé sur podium et de Fashion Night célébrant la création contemporaine à Lokossa.
            </p>

            <div
              className="mt-3.5 flex flex-wrap lg:grid lg:grid-cols-3 items-center gap-x-4 gap-y-1.5 border-y py-2.5 text-xs sm:text-sm tabular-nums"
              style={{
                borderColor: "rgba(247, 242, 234, 0.2)",
                color: "var(--ink-light)",
              }}
            >
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Calendar
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                  style={{ color: "var(--accent-gold-sand)" }}
                  aria-hidden="true"
                />
                <span>26 &amp; 27 fév. 2027</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                  style={{ color: "var(--accent-gold-sand)" }}
                  aria-hidden="true"
                />
                <span>ENSET &amp; Agnivedji</span>
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold">
                <Ticket
                  className="h-3.5 w-3.5 sm:h-4 sm:w-4 shrink-0"
                  style={{ color: "var(--accent-gold-sand)" }}
                  aria-hidden="true"
                />
                <span>Pass dès 2 000 FCFA</span>
              </span>
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
              <Link
                href="/#billetterie"
                className="btn-primary-dark inline-flex items-center justify-center gap-2 rounded-sm px-6 sm:px-7 py-3.5 text-base shadow-lg"
              >
                <Ticket className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>Acheter mon ticket</span>
              </Link>
              <Link
                href="/tombola"
                className="btn-secondary-dark inline-flex items-center justify-center gap-2 rounded-sm px-5 sm:px-6 py-3 sm:py-3.5 text-sm sm:text-base"
                style={{
                  borderColor: "var(--accent-gold-sand)",
                  color: "var(--accent-gold-sand)",
                  backgroundColor: "rgba(9, 8, 7, 0.78)",
                }}
              >
                <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Tombola · 200 FCFA</span>
              </Link>
            </div>
          </div>

          {/* Composition photo éditoriale sur desktop (lg+) */}
          <div className="hidden lg:flex relative justify-end">
            <div className="relative w-full max-w-[420px]">
              <div
                className="relative h-[min(430px,calc(100svh-120px))] w-full overflow-hidden rounded-sm img-outline-dark"
                style={{ backgroundColor: "var(--bg-charcoal)" }}
              >
                <EditorialVisual
                  visualType="photo-color"
                  alt="Silhouette officielle Cosmogonie Noir : mannequin coiffé d’un tambour traditionnel portant une tunique en coton tissé"
                  imageFocus="50% 18%"
                  priority
                  sizes="420px"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(9,8,7,0.08) 0%, rgba(9,8,7,0) 45%, rgba(9,8,7,0.72) 100%)",
                  }}
                />
              </div>

              <div
                className="absolute -left-8 bottom-4 w-[148px] aspect-[3/4] overflow-hidden rounded-sm border shadow-2xl"
                style={{
                  borderColor: "var(--line-gold)",
                  backgroundColor: "var(--bg-obsidian)",
                }}
              >
                <EditorialVisual
                  visualType="runway"
                  alt="Passage défilé Cosmogonie Noir en coton tissé"
                  imageFocus="50% 15%"
                  sizes="148px"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
