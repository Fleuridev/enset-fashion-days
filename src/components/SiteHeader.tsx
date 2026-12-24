"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Sparkles, Ticket, X } from "lucide-react";

const NAV_LINKS = [
  { href: "/#a-propos", label: "À propos" },
  { href: "/#programme", label: "Programme" },
  { href: "/#galerie", label: "Galerie" },
] as const;

export function SiteHeader() {
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const pathname = usePathname();
  const menuOpen = openForPath === pathname;
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenForPath(null);
        toggleBtnRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    firstDrawerLinkRef.current?.focus();

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: "rgba(9, 8, 7, 0.94)",
        backdropFilter: "blur(12px)",
        borderColor: "var(--line-dark)",
      }}
    >
      <div className="mx-auto flex h-[60px] lg:h-[68px] max-w-[1240px] items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2 shrink"
          style={{ color: "var(--ink-light)" }}
        >
          <span
            className="inline-flex h-8 px-2 items-center justify-center rounded-sm border font-display text-xs font-extrabold tracking-normal shrink-0"
            style={{
              borderColor: "var(--line-gold)",
              color: "var(--accent-gold-sand)",
              backgroundColor: "var(--bg-charcoal)",
            }}
            aria-hidden="true"
          >
            EFD
          </span>
          <span className="font-display text-xs sm:text-base font-bold tracking-tight truncate">
            <span className="sm:hidden">FASHION DAYS</span>
            <span className="hidden sm:inline">ENSET FASHION DAYS</span>
          </span>
        </Link>

        {/* Navigation desktop strictement sur 1 ligne */}
        <nav
          aria-label="Navigation principale"
          className="hidden lg:flex items-center gap-6"
        >
          <ul className="flex items-center gap-5">
            {NAV_LINKS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-sm font-medium whitespace-nowrap py-2 transition-colors"
                  style={{ color: "var(--ink-light-muted)" }}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2.5">
            <Link
              href="/tombola"
              className="btn-secondary-dark inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-2 text-sm whitespace-nowrap shrink-0"
              style={{
                borderColor: "var(--line-gold)",
                color: "var(--accent-gold-sand)",
              }}
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Tombola</span>
            </Link>

            <Link
              href="/#billetterie"
              className="btn-primary-dark inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm whitespace-nowrap shrink-0"
            >
              <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Acheter un ticket</span>
            </Link>
          </div>
        </nav>

        {/* Actions mobiles adaptées 390px sans débordement */}
        <div className="flex items-center gap-2 shrink-0 lg:hidden">
          <Link
            href="/#billetterie"
            className="btn-primary-dark inline-flex items-center justify-center gap-1.5 rounded-sm px-3 py-2 text-xs font-bold whitespace-nowrap"
          >
            <Ticket className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Ticket</span>
          </Link>

          <button
            ref={toggleBtnRef}
            type="button"
            onClick={() => setOpenForPath(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={
              menuOpen
                ? "Fermer le menu de navigation"
                : "Ouvrir le menu de navigation"
            }
            className="tap-target inline-flex items-center justify-center rounded-sm border"
            style={{
              borderColor: "var(--line-dark)",
              color: "var(--ink-light)",
              backgroundColor: "var(--bg-charcoal)",
            }}
          >
            {menuOpen ? (
              <X className="h-5 w-5 shrink-0" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Tiroir mobile accessible au clavier */}
      {menuOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t px-4 py-4 sm:px-6"
          style={{
            backgroundColor: "var(--bg-obsidian)",
            borderColor: "var(--line-dark)",
          }}
        >
          <nav aria-label="Navigation mobile">
            <ul className="flex flex-col gap-1">
              {NAV_LINKS.map((item, idx) => (
                <li key={item.href}>
                  <Link
                    ref={idx === 0 ? firstDrawerLinkRef : undefined}
                    href={item.href}
                    onClick={() => setOpenForPath(null)}
                    className="flex min-h-[44px] items-center rounded-sm px-3 text-base font-medium"
                    style={{ color: "var(--ink-light)" }}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/tombola"
                  onClick={() => setOpenForPath(null)}
                  className="flex min-h-[44px] items-center gap-2 rounded-sm px-3 text-base font-semibold"
                  style={{ color: "var(--accent-gold-sand)" }}
                >
                  <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Tombola (200 F / 500 F)</span>
                </Link>
              </li>
            </ul>
            <div
              className="mt-3 pt-3 border-t"
              style={{ borderColor: "var(--line-dark)" }}
            >
              <Link
                href="/#billetterie"
                onClick={() => setOpenForPath(null)}
                className="btn-primary-dark flex w-full items-center justify-center gap-2 rounded-sm px-4 py-3 text-base"
              >
                <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Acheter un ticket</span>
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
