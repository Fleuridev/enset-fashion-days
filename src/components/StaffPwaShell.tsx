"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Download,
  QrCode,
  ShieldCheck,
  Smartphone,
  Wifi,
  WifiOff,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

function subscribeOnline(callback: () => void): () => void {
  window.addEventListener("online", callback);
  window.addEventListener("offline", callback);
  return () => {
    window.removeEventListener("online", callback);
    window.removeEventListener("offline", callback);
  };
}

function getOnlineSnapshot(): boolean {
  return navigator.onLine;
}

function subscribeStandalone(callback: () => void): () => void {
  const mql = window.matchMedia("(display-mode: standalone)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getStandaloneSnapshot(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true
  );
}

function subscribeNoop(): () => void {
  return () => {};
}

function getIosHintSnapshot(): boolean {
  if (getStandaloneSnapshot()) return false;
  return /iphone|ipad|ipod/.test(navigator.userAgent.toLowerCase());
}

export function StaffPwaShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const online = useSyncExternalStore(
    subscribeOnline,
    getOnlineSnapshot,
    () => true
  );
  const standaloneMode = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const showIosHint = useSyncExternalStore(
    subscribeNoop,
    getIosHintSnapshot,
    () => false
  );

  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [appJustInstalled, setAppJustInstalled] = useState(false);
  const installed = standaloneMode || appJustInstalled;

  useEffect(() => {
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setAppJustInstalled(true);
      setInstallEvent(null);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstall);
    window.addEventListener("appinstalled", handleInstalled);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw-staff.js", { scope: "/" })
        .catch((err) => {
          console.warn("[EFD Staff PWA] Échec enregistrement Service Worker :", err);
        });
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstall);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const choice = await installEvent.userChoice;
    if (choice.outcome === "accepted") {
      setAppJustInstalled(true);
      setInstallEvent(null);
    }
  };

  const navItems = [
    { href: "/staff", label: "Portail", icon: Smartphone },
    { href: "/controle", label: "Contrôle", icon: QrCode },
    { href: "/admin", label: "Admin", icon: ShieldCheck },
  ];

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ backgroundColor: "var(--bg-obsidian)", color: "var(--ink-light)" }}
    >
      {/* Barre PWA dédiée Staff */}
      <header
        className="sticky top-0 z-40 border-b"
        style={{
          backgroundColor: "rgba(9, 8, 7, 0.96)",
          backdropFilter: "blur(10px)",
          borderColor: "var(--line-dark)",
        }}
      >
        <div className="mx-auto flex min-h-[60px] max-w-[1240px] flex-wrap items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/staff"
              className="font-display text-sm sm:text-base font-extrabold tracking-tight truncate"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              EFD · STAFF PWA
            </Link>

            <span
              className="inline-flex items-center gap-1 rounded-sm border px-2 py-0.5 text-[11px] font-semibold"
              style={{
                borderColor: online ? "var(--state-valid)" : "var(--state-warn)",
                color: online ? "#7de2b2" : "#fcd39d",
                backgroundColor: "rgba(20, 17, 15, 0.8)",
              }}
              aria-live="polite"
            >
              {online ? (
                <>
                  <Wifi className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>En ligne</span>
                </>
              ) : (
                <>
                  <WifiOff className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span>Hors ligne</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <nav aria-label="Navigation application staff" className="flex items-center gap-1.5">
              {navItems.map((item) => {
                const active =
                  pathname === item.href || pathname === `${item.href}/`;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="tap-target inline-flex items-center gap-1.5 rounded-sm border px-2.5 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition-colors"
                    style={{
                      backgroundColor: active
                        ? "var(--accent-gold-sand)"
                        : "var(--bg-charcoal)",
                      color: active ? "var(--ink-dark)" : "var(--ink-light)",
                      borderColor: active
                        ? "var(--accent-gold-sand)"
                        : "var(--line-dark)",
                    }}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {installEvent && !installed && (
              <button
                type="button"
                onClick={() => void handleInstallClick()}
                className="tap-target inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-bold"
                style={{
                  backgroundColor: "var(--accent-forest)",
                  color: "var(--bg-white)",
                }}
              >
                <Download className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span className="hidden sm:inline">Installer l’app</span>
              </button>
            )}
          </div>
        </div>

        {showIosHint && !installed && (
          <div
            className="border-t px-4 py-1.5 text-center text-xs"
            style={{
              borderColor: "var(--line-dark)",
              backgroundColor: "var(--bg-charcoal)",
              color: "var(--ink-light-muted)",
            }}
          >
            iPhone / iPad : touchez <strong>Partager</strong> puis{" "}
            <strong>Sur l’écran d’accueil</strong> pour installer EFD Staff.
          </div>
        )}
      </header>

      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  );
}
