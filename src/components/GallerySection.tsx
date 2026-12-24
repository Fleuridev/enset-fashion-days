"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { GALLERY_ITEMS, type GalleryItem } from "@/data/mock-data";
import { EditorialVisual } from "./EditorialVisual";

type GalleryFilter = "Toutes" | GalleryItem["category"];
const FILTERS: GalleryFilter[] = [
  "Toutes",
  "Créations",
  "Préparatifs",
  "Coulisses",
];

export function GallerySection() {
  const [activeFilter, setActiveFilter] = useState<GalleryFilter>("Toutes");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);

  const filteredItems =
    activeFilter === "Toutes"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeFilter);

  const activeItem =
    selectedIndex !== null ? filteredItems[selectedIndex] ?? null : null;

  useEffect(() => {
    if (selectedIndex === null) return;

    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
        lastTriggerRef.current?.focus();
      } else if (event.key === "ArrowRight") {
        setSelectedIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (event.key === "ArrowLeft") {
        setSelectedIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedIndex, filteredItems.length]);

  const closeLightbox = () => {
    setSelectedIndex(null);
    lastTriggerRef.current?.focus();
  };

  const scrollCarousel = (direction: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth - 48);
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <section
      id="galerie"
      data-surface="light"
      className="border-b py-10 sm:py-14 lg:py-24"
      style={{
        backgroundColor: "var(--bg-ivory)",
        color: "var(--ink-dark)",
        borderColor: "var(--line-light)",
      }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--accent-earth)" }}
            >
              Galerie &amp; Lookbook
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl leading-[1.06] font-bold tracking-tight">
              Regard sur l’atelier et la scène
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filtrer la galerie par catégorie"
            className="flex gap-2 overflow-x-auto pb-1 lg:pb-0 lg:flex-wrap"
          >
            {FILTERS.map((filter) => {
              const active = filter === activeFilter;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => {
                    setActiveFilter(filter);
                    setSelectedIndex(null);
                    scrollerRef.current?.scrollTo({ left: 0, behavior: "auto" });
                  }}
                  aria-pressed={active}
                  className="tap-target rounded-sm border px-3.5 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors"
                  style={{
                    backgroundColor: active
                      ? "var(--ink-dark)"
                      : "var(--bg-white)",
                    color: active ? "var(--ink-light)" : "var(--ink-dark)",
                    borderColor: active
                      ? "var(--ink-dark)"
                      : "var(--line-light)",
                  }}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {/* Contrôles de navigation horizontale sur mobile (< lg) */}
        <div className="mt-5 flex items-center justify-between gap-3 lg:hidden">
          <p
            className="text-xs font-medium tabular-nums"
            style={{ color: "var(--ink-dark-muted)" }}
          >
            {filteredItems.length} visuels · Balayez horizontalement
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Faire défiler la galerie vers la gauche"
              className="tap-target inline-flex items-center justify-center rounded-sm border"
              style={{
                borderColor: "var(--line-light)",
                backgroundColor: "var(--bg-white)",
                color: "var(--ink-dark)",
              }}
            >
              <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Faire défiler la galerie vers la droite"
              className="tap-target inline-flex items-center justify-center rounded-sm border"
              style={{
                borderColor: "var(--line-light)",
                backgroundColor: "var(--bg-white)",
                color: "var(--ink-dark)",
              }}
            >
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {/* Carrousel horizontal avec aperçu sur mobile (< lg), grille 3 colonnes sur desktop */}
      <div
        ref={scrollerRef}
        className="mt-4 lg:mt-11 flex gap-4 overflow-x-auto px-4 scroll-px-4 snap-x snap-mandatory lg:mx-auto lg:max-w-[1240px] lg:grid lg:grid-cols-3 lg:gap-7 lg:overflow-visible lg:px-6"
      >
        {filteredItems.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={(event) => {
              lastTriggerRef.current = event.currentTarget;
              setSelectedIndex(idx);
            }}
            className="card-interactive group flex w-[calc(100%-52px)] sm:w-[320px] lg:w-auto shrink-0 snap-start min-w-0 flex-col text-left"
            aria-label={`Agrandir : ${item.title}`}
          >
            <div
              className="relative aspect-[4/5] w-full overflow-hidden rounded-sm img-outline-light"
              style={{ backgroundColor: "var(--bg-greige)" }}
            >
              <EditorialVisual
                visualType={item.visualType}
                alt={item.title}
                imageFocus={item.imageFocus}
                sizes="(max-width: 639px) 84vw, (max-width: 1023px) 320px, 390px"
              />
              <span
                className="absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-sm border"
                style={{
                  backgroundColor: "rgba(9, 8, 7, 0.84)",
                  borderColor: "var(--line-gold)",
                  color: "var(--accent-gold-sand)",
                }}
                aria-hidden="true"
              >
                <Expand className="h-4 w-4" />
              </span>
            </div>

            <div className="pt-3 min-w-0">
              <p
                className="text-xs font-semibold"
                style={{ color: "var(--accent-earth)" }}
              >
                {item.category}
              </p>
              <h3 className="mt-1 font-display text-lg sm:text-xl font-bold leading-snug">
                {item.title}
              </h3>
              <p
                className="mt-1 text-xs sm:text-sm line-clamp-2"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                {item.caption}
              </p>
            </div>
          </button>
        ))}
      </div>

      {/* Visionneuse accessible au clavier */}
      {activeItem && selectedIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="lightbox-title"
          data-surface="dark"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          style={{ backgroundColor: "rgba(9, 8, 7, 0.94)" }}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              closeLightbox();
            }
          }}
        >
          <div
            className="relative flex max-h-[100dvh] w-full max-w-3xl flex-col overflow-hidden rounded-sm border"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-gold)",
              color: "var(--ink-light)",
            }}
          >
            <div
              className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6"
              style={{ borderColor: "var(--line-dark)" }}
            >
              <div className="min-w-0">
                <p
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: "var(--accent-gold-sand)" }}
                >
                  {activeItem.category} · {selectedIndex + 1} /{" "}
                  {filteredItems.length}
                </p>
                <h3
                  id="lightbox-title"
                  className="font-display text-lg sm:text-2xl font-bold truncate"
                >
                  {activeItem.title}
                </h3>
              </div>

              <button
                ref={closeBtnRef}
                type="button"
                onClick={closeLightbox}
                aria-label="Fermer la visionneuse"
                className="tap-target inline-flex items-center justify-center rounded-sm border px-3"
                style={{
                  borderColor: "var(--line-dark)",
                  color: "var(--ink-light)",
                  backgroundColor: "var(--bg-obsidian)",
                }}
              >
                <X className="h-5 w-5 shrink-0" aria-hidden="true" />
              </button>
            </div>

            <div className="overflow-y-auto px-4 py-3">
              <div className="relative mx-auto w-full max-w-md aspect-[4/5] overflow-hidden img-outline-dark">
                <EditorialVisual
                  visualType={activeItem.visualType}
                  alt={activeItem.title}
                  imageFocus={activeItem.imageFocus}
                  sizes="(max-width: 768px) 92vw, 448px"
                />
              </div>
            </div>

            <div
              className="flex flex-col gap-3 border-t px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6"
              style={{ borderColor: "var(--line-dark)" }}
            >
              <p
                className="text-xs sm:text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {activeItem.caption}
              </p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex(
                      (selectedIndex - 1 + filteredItems.length) %
                        filteredItems.length
                    )
                  }
                  aria-label="Image précédente"
                  className="tap-target btn-secondary-dark inline-flex items-center justify-center rounded-sm px-3"
                >
                  <ChevronLeft className="h-5 w-5 shrink-0" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSelectedIndex((selectedIndex + 1) % filteredItems.length)
                  }
                  aria-label="Image suivante"
                  className="tap-target btn-secondary-dark inline-flex items-center justify-center rounded-sm px-3"
                >
                  <ChevronRight className="h-5 w-5 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
