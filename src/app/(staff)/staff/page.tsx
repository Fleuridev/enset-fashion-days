"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Download,
  QrCode,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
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

export default function StaffPortalHubPage() {
  const [installEvent, setInstallEvent] =
    useState<BeforeInstallPromptEvent | null>(null);
  const standaloneMode = useSyncExternalStore(
    subscribeStandalone,
    getStandaloneSnapshot,
    () => false
  );
  const [appJustInstalled, setAppJustInstalled] = useState(false);
  const isStandalone = standaloneMode || appJustInstalled;

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setAppJustInstalled(true);
      setInstallEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const installApp = async () => {
    if (!installEvent) return;
    await installEvent.prompt();
    const res = await installEvent.userChoice;
    if (res.outcome === "accepted") {
      setAppJustInstalled(true);
      setInstallEvent(null);
    }
  };

  return (
    <main
      id="main-content"
      data-surface="dark"
      className="gala-stage flex-1 py-10 sm:py-16"
    >
      <div className="mx-auto max-w-[820px] px-4 sm:px-6">
        <p
          className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold"
          style={{ color: "var(--accent-gold-sand)" }}
        >
          <Smartphone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Application terrain privée · Filière MM-V</span>
        </p>

        <h1 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold tracking-tight">
          ENSET Fashion Days · Espace Staff
        </h1>
        <p
          className="mt-2 text-sm sm:text-base max-w-2xl"
          style={{ color: "var(--ink-light-muted)" }}
        >
          Portail installable sur smartphone (PWA) pour les agents aux portes et l’administration. Cette section n’est liée nulle part sur l’accueil public.
        </p>

        {installEvent && !isStandalone && (
          <div
            className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-sm border p-4 sm:p-5"
            style={{
              backgroundColor: "rgba(26, 74, 54, 0.25)",
              borderColor: "var(--accent-forest)",
            }}
          >
            <div>
              <p className="text-sm font-bold">
                Installer l’application EFD Staff sur cet appareil
              </p>
              <p
                className="mt-0.5 text-xs"
                style={{ color: "var(--ink-light-muted)" }}
              >
                Lancement plein écran sans barre d’adresse + cache de secours hors ligne aux entrées.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void installApp()}
              className="btn-primary-dark inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm shrink-0"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Installer la PWA</span>
            </button>
          </div>
        )}

        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <Link
            href="/controle"
            className="card-interactive flex flex-col justify-between rounded-sm border p-6"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-gold)",
            }}
          >
            <div>
              <span
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border"
                style={{
                  borderColor: "var(--line-gold)",
                  backgroundColor: "var(--bg-obsidian)",
                  color: "var(--accent-gold-sand)",
                }}
              >
                <QrCode className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold">
                Contrôle des entrées
              </h2>
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                Connexion agent par identifiant de porte + code PIN. Lecture QR caméra, contrôle séparé Jour 1 / Jour 2 et file hors ligne.
              </p>
            </div>

            <span
              className="mt-6 inline-flex items-center gap-2 text-sm font-bold"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              <span>Ouvrir le scanner (/controle)</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>
          </Link>

          <Link
            href="/admin"
            className="card-interactive flex flex-col justify-between rounded-sm border p-6"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-dark)",
            }}
          >
            <div>
              <span
                className="inline-flex h-11 w-11 items-center justify-center rounded-sm border"
                style={{
                  borderColor: "var(--line-dark)",
                  backgroundColor: "var(--bg-obsidian)",
                  color: "var(--ink-light)",
                }}
              >
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-2xl font-bold">
                Administration MM-V
              </h2>
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                Connexion administrateur : recettes, commandes, tirages, gestion des postes/PIN, coupure de session et export CSV.
              </p>
            </div>

            <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold">
              <span>Ouvrir l’admin (/admin)</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </span>
          </Link>
        </div>

        <p
          className="mt-8 text-xs"
          style={{ color: "var(--ink-light-muted)" }}
        >
          {isStandalone
            ? "Mode application installée actif (PWA)."
            : "Astuce Android Chrome : ouvrez le menu ⋮ du navigateur → « Ajouter à l’écran d’accueil » ou « Installer l’application »."}
        </p>
      </div>
    </main>
  );
}
