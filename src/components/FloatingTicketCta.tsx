"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Ticket } from "lucide-react";

export function FloatingTicketCta() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      const hero = document.getElementById("hero");
      const tombola = document.getElementById("tombola");
      const ticketing = document.getElementById("billetterie");

      const pastHero = hero
        ? hero.getBoundingClientRect().bottom < 80
        : window.scrollY > 420;

      const isSectionVisible = (el: HTMLElement | null) => {
        if (!el) return false;
        const rect = el.getBoundingClientRect();
        return rect.top < window.innerHeight - 80 && rect.bottom > 80;
      };

      setVisible(
        pastHero && !isSectionVisible(tombola) && !isSectionVisible(ticketing)
      );
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });
    window.addEventListener("resize", updateVisibility);

    return () => {
      window.removeEventListener("scroll", updateVisibility);
      window.removeEventListener("resize", updateVisibility);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      className="no-print fixed inset-x-3 sm:inset-x-auto sm:right-4 z-40 flex items-center gap-2 rounded-sm border p-1.5 shadow-2xl"
      style={{
        bottom: "calc(12px + env(safe-area-inset-bottom))",
        backgroundColor: "rgba(9, 8, 7, 0.95)",
        backdropFilter: "blur(10px)",
        borderColor: "var(--line-gold)",
      }}
      role="region"
      aria-label="Accès rapide billetterie et tirage gagnant"
    >
      <Link
        href="/tombola"
        className="btn-secondary-dark flex-1 sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-sm px-3 py-2.5 text-xs sm:text-sm"
        style={{
          borderColor: "var(--line-gold)",
          color: "var(--accent-gold-sand)",
        }}
      >
        <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Tirage · 200 F</span>
      </Link>

      <Link
        href="/#billetterie"
        className="btn-primary-dark flex-[1.25] sm:flex-initial inline-flex items-center justify-center gap-1.5 rounded-sm px-3.5 py-2.5 text-xs sm:text-sm"
      >
        <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span>Acheter un ticket</span>
      </Link>
    </div>
  );
}
