"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  Camera,
  CheckCircle2,
  KeyRound,
  LogOut,
  QrCode,
  RefreshCw,
  ShieldCheck,
  WifiOff,
  XCircle,
} from "lucide-react";

interface StaffInfo {
  id: string;
  code: string;
  displayName: string;
  role: "ADMIN" | "AGENT";
  gateLabel: string;
}

type ScanResultStatus = "valid" | "confirmed" | "used" | "invalid" | "queued";

interface ScanResult {
  status: ScanResultStatus;
  code: string;
  title: string;
  detail: string;
  ticket?: {
    code: string;
    holderFirstName: string;
    holderLastName: string;
    passType: string;
  };
}

interface ScanHistoryEntry {
  id: string;
  code: string;
  day: 1 | 2;
  status: string;
  detail: string;
  gateName: string;
  timeLabel: string;
}

interface OfflineQueueItem {
  id: string;
  rawCode: string;
  day: 1 | 2;
  queuedAt: string;
}

// Interfaces globales déclarées dans src/types/global.d.ts

const OFFLINE_QUEUE_KEY = "efd_offline_checkin_queue_v1";

function readOfflineQueue(): OfflineQueueItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(OFFLINE_QUEUE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as OfflineQueueItem[]) : [];
  } catch {
    return [];
  }
}

function writeOfflineQueue(items: OfflineQueueItem[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(OFFLINE_QUEUE_KEY, JSON.stringify(items));
  } catch {
    // Ignorer si stockage plein
  }
}

export default function ControlePage() {
  const [authLoading, setAuthLoading] = useState(true);
  const [staff, setStaff] = useState<StaffInfo | null>(null);
  const [loginCode, setLoginCode] = useState("");
  const [loginSecret, setLoginSecret] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginSubmitting, setLoginSubmitting] = useState(false);

  const [selectedDay, setSelectedDay] = useState<1 | 2>(1);
  const [manualCode, setManualCode] = useState("");
  const [scanningBusy, setScanningBusy] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraNotice, setCameraNotice] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [stats, setStats] = useState({
    totalValidTickets: 0,
    day1Count: 0,
    day2Count: 0,
  });
  const [history, setHistory] = useState<ScanHistoryEntry[]>([]);
  const [offlineQueue, setOfflineQueue] = useState<OfflineQueueItem[]>([]);
  const [syncingQueue, setSyncingQueue] = useState(false);
  const [syncReport, setSyncReport] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const loadGateState = useCallback(async () => {
    try {
      const res = await fetch("/api/controle/scan", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setStaff(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        staff?: StaffInfo;
        stats?: { totalValidTickets: number; day1Count: number; day2Count: number };
        history?: ScanHistoryEntry[];
      };
      if (data.staff) setStaff(data.staff);
      if (data.stats) setStats(data.stats);
      if (data.history) setHistory(data.history);
    } catch {
      // Garde l'état local si hors ligne temporaire
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setOfflineQueue(readOfflineQueue());
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (cancelled) return;
        if (!res.ok) {
          setStaff(null);
          return;
        }
        const data = (await res.json()) as {
          authenticated?: boolean;
          staff?: StaffInfo | null;
        };
        if (data.authenticated && data.staff) {
          setStaff(data.staff);
          await loadGateState();
        } else {
          setStaff(null);
        }
      } catch {
        // Hors ligne au chargement : laisser l'écran prêt
      } finally {
        if (!cancelled) setAuthLoading(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [loadGateState]);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const queueOfflineCheckin = (rawCode: string, day: 1 | 2) => {
    const clean = rawCode.trim();
    if (!clean) return;
    const item: OfflineQueueItem = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      rawCode: clean,
      day,
      queuedAt: new Date().toLocaleTimeString("fr-FR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    const next = [item, ...offlineQueue];
    setOfflineQueue(next);
    writeOfflineQueue(next);
    setScanResult({
      status: "queued",
      code: clean,
      title: `Mis en file locale (hors ligne) — Jour ${day}`,
      detail:
        "Connexion serveur indisponible : ce passage est sauvegardé sur cet appareil et devra être synchronisé dès le retour du réseau.",
    });
  };

  const syncOfflineQueue = useCallback(async () => {
    const current = readOfflineQueue();
    if (current.length === 0 || syncingQueue) return;
    setSyncingQueue(true);
    setSyncReport(null);

    let confirmedCount = 0;
    let rejectedCount = 0;
    const remaining: OfflineQueueItem[] = [];

    for (const item of current) {
      try {
        const res = await fetch("/api/controle/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            rawCode: item.rawCode,
            day: item.day,
            action: "confirm",
          }),
        });
        if (!res.ok && res.status >= 500) {
          remaining.push(item);
          continue;
        }
        const data = (await res.json()) as { result?: ScanResult };
        if (data.result?.status === "confirmed") {
          confirmedCount += 1;
        } else {
          rejectedCount += 1;
        }
      } catch {
        remaining.push(item);
      }
    }

    setOfflineQueue(remaining);
    writeOfflineQueue(remaining);
    setSyncReport(
      `Synchronisation : ${confirmedCount} validé(s), ${rejectedCount} refusé(s) ou déjà utilisé(s), ${remaining.length} restant(s).`
    );
    await loadGateState();
    setSyncingQueue(false);
  }, [loadGateState, syncingQueue]);

  useEffect(() => {
    const onOnline = () => {
      if (staff && readOfflineQueue().length > 0) {
        void syncOfflineQueue();
      }
    };
    window.addEventListener("online", onOnline);
    return () => {
      window.removeEventListener("online", onOnline);
    };
  }, [staff, syncOfflineQueue]);

  const evaluateCode = useCallback(
    async (rawCode: string, day: 1 | 2, action: "check" | "confirm" = "check") => {
      const clean = rawCode.trim();
      if (!clean) return;
      setScanningBusy(true);
      try {
        const res = await fetch("/api/controle/scan", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ rawCode: clean, day, action }),
        });
        if (res.status === 401 || res.status === 403) {
          setStaff(null);
          stopCamera();
          return;
        }
        if (res.status === 503) {
          setScanResult({
            status: "queued",
            code: clean,
            title: "Réseau indisponible (hors ligne)",
            detail:
              "Le serveur est injoignable. Vous pouvez placer ce billet en file d’attente locale en attendant la reconnexion.",
          });
          return;
        }
        const data = (await res.json()) as {
          error?: string;
          result?: ScanResult;
        };
        if (data.result) {
          setScanResult(data.result);
          await loadGateState();
        } else if (data.error) {
          setScanResult({
            status: "invalid",
            code: clean,
            title: "Contrôle impossible",
            detail: data.error,
          });
        }
      } catch {
        setScanResult({
          status: "queued",
          code: clean,
          title: "Réseau indisponible (hors ligne)",
          detail:
            "Le serveur est injoignable. Vous pouvez placer ce billet en file d’attente locale pour le synchroniser dès reconnexion.",
        });
      } finally {
        setScanningBusy(false);
      }
    },
    [loadGateState, stopCamera]
  );

  useEffect(() => {
    if (!cameraActive || !staff) return;

    let stopped = false;
    let pollTimer: number | null = null;
    let busy = false;

    async function startCameraScanner() {
      setCameraNotice(null);
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraNotice(
          "Accès caméra indisponible sur ce navigateur (utilisez HTTPS ou la saisie manuelle ci-dessous)."
        );
        setCameraActive(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: "environment" },
          audio: false,
        });
        if (stopped) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }

        const DetectorCtor = window.BarcodeDetector;
        if (!DetectorCtor) {
          setCameraNotice(
            "Caméra active, mais détection QR automatique non prise en charge sur ce navigateur : collez ou saisissez le code manuellement."
          );
          return;
        }

        const detector = new DetectorCtor({ formats: ["qr_code"] });
        pollTimer = window.setInterval(async () => {
          if (stopped || busy || !videoRef.current) return;
          if (videoRef.current.readyState < 2) return;
          busy = true;
          try {
            const found = await detector.detect(videoRef.current);
            const raw = found[0]?.rawValue?.trim();
            if (raw) {
              setManualCode(raw);
              stopCamera();
              await evaluateCode(raw, selectedDay, "check");
            }
          } catch {
            // Frame vidéo temporairement illisible
          } finally {
            busy = false;
          }
        }, 450);
      } catch {
        setCameraNotice(
          "Permission caméra refusée ou appareil photo introuvable. Utilisez la saisie manuelle ci-dessous."
        );
        setCameraActive(false);
      }
    }

    void startCameraScanner();

    return () => {
      stopped = true;
      if (pollTimer !== null) {
        window.clearInterval(pollTimer);
      }
    };
  }, [cameraActive, staff, selectedDay, evaluateCode, stopCamera]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setLoginSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: loginCode,
          secret: loginSecret,
          portal: "controle",
        }),
      });
      const data = (await res.json()) as {
        error?: string;
        staff?: StaffInfo;
      };
      if (!res.ok || !data.staff) {
        setLoginError(data.error || "Connexion refusée.");
        return;
      }
      setStaff(data.staff);
      setLoginSecret("");
      await loadGateState();
    } catch {
      setLoginError("Serveur injoignable. Vérifiez la connexion réseau.");
    } finally {
      setLoginSubmitting(false);
    }
  };

  const handleLogout = async () => {
    stopCamera();
    await fetch("/api/auth/logout", { method: "POST" });
    setStaff(null);
    setScanResult(null);
    setHistory([]);
  };

  return (
    <main
      id="main-content"
      data-surface="dark"
      className="flex-1 py-8 sm:py-10"
      style={{
        backgroundColor: "var(--bg-obsidian)",
        color: "var(--ink-light)",
      }}
    >
      <div className="mx-auto max-w-[660px] px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/staff"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium underline underline-offset-4"
            style={{ color: "var(--ink-light-muted)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Portail Staff</span>
          </Link>

          {staff && (
            <button
              type="button"
              onClick={() => void handleLogout()}
              className="tap-target inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-semibold"
              style={{
                borderColor: "var(--line-dark)",
                color: "var(--ink-light-muted)",
              }}
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Déconnexion</span>
            </button>
          )}
        </div>

        {authLoading ? (
          <div className="mt-10 rounded-sm border p-8 text-center text-sm" style={{ borderColor: "var(--line-dark)" }}>
            Vérification de la session poste de contrôle…
          </div>
        ) : !staff ? (
          <section
            aria-label="Connexion au portail agent de contrôle"
            className="mt-6 rounded-sm border p-6 sm:p-8"
            style={{
              backgroundColor: "var(--bg-charcoal)",
              borderColor: "var(--line-gold)",
            }}
          >
            <div className="flex items-center gap-2.5 text-sm font-semibold" style={{ color: "var(--accent-gold-sand)" }}>
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Portail sécurisé · Contrôle des entrées</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              Connexion Agent de porte
            </h1>
            <p className="mt-2 text-sm" style={{ color: "var(--ink-light-muted)" }}>
              Identifiez votre poste avec votre code agent et votre PIN temporaire attribués par l’administration MM-V.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="gate-code" className="block text-sm font-semibold">
                  Identifiant de poste
                </label>
                <input
                  id="gate-code"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  placeholder="Ex. PORTE-ENSET ou ACCES-VIP"
                  className="mt-1.5 w-full min-h-[46px] rounded-sm border px-3.5 py-2.5 text-base uppercase"
                  style={{
                    borderColor: "var(--line-dark)",
                    backgroundColor: "var(--bg-obsidian)",
                    color: "var(--ink-light)",
                  }}
                />
              </div>

              <div>
                <label htmlFor="gate-secret" className="block text-sm font-semibold">
                  Code PIN / Mot de passe
                </label>
                <input
                  id="gate-secret"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginSecret}
                  onChange={(e) => setLoginSecret(e.target.value)}
                  placeholder="Code PIN du poste"
                  className="mt-1.5 w-full min-h-[46px] rounded-sm border px-3.5 py-2.5 text-base"
                  style={{
                    borderColor: "var(--line-dark)",
                    backgroundColor: "var(--bg-obsidian)",
                    color: "var(--ink-light)",
                  }}
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="rounded-sm p-3.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--state-error)",
                    color: "var(--bg-white)",
                  }}
                >
                  {loginError}
                </div>
              )}

              <button
                type="submit"
                disabled={loginSubmitting}
                className="btn-primary-dark flex w-full items-center justify-center gap-2 rounded-sm px-5 py-3 text-base"
              >
                <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  {loginSubmitting ? "Vérification…" : "Ouvrir le scanner"}
                </span>
              </button>
            </form>

            <p className="mt-5 text-xs" style={{ color: "var(--ink-light-muted)" }}>
              Accès strictement limité au contrôle QR (aucun accès aux recettes ni aux exports). Chaque session expire automatiquement après 12 heures et reste révocable depuis l’espace Admin.
            </p>
          </section>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h1 className="font-display text-3xl sm:text-4xl font-semibold">
                  Contrôle des entrées
                </h1>
                <p className="mt-1 text-sm" style={{ color: "var(--accent-gold-sand)" }}>
                  {staff.displayName} · {staff.gateLabel} ({staff.code})
                </p>
              </div>

              <div className="flex gap-3 text-xs tabular-nums" style={{ color: "var(--ink-light-muted)" }}>
                <span>J1 : <strong style={{ color: "var(--ink-light)" }}>{stats.day1Count}</strong></span>
                <span>J2 : <strong style={{ color: "var(--ink-light)" }}>{stats.day2Count}</strong></span>
                <span>Total : <strong style={{ color: "var(--ink-light)" }}>{stats.totalValidTickets}</strong></span>
              </div>
            </div>

            {/* File d'attente hors ligne s'il y a des scans différés */}
            {(offlineQueue.length > 0 || syncReport) && (
              <div
                className="mt-4 rounded-sm border p-3.5 text-xs sm:text-sm"
                style={{
                  borderColor: "var(--state-warn)",
                  backgroundColor: "rgba(148, 86, 17, 0.22)",
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 font-semibold">
                    <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      {offlineQueue.length > 0
                        ? `${offlineQueue.length} passage(s) en attente de synchronisation serveur`
                        : syncReport}
                    </span>
                  </div>
                  {offlineQueue.length > 0 && (
                    <button
                      type="button"
                      disabled={syncingQueue}
                      onClick={() => void syncOfflineQueue()}
                      className="inline-flex items-center gap-1.5 rounded-sm px-3 py-1.5 text-xs font-bold"
                      style={{
                        backgroundColor: "var(--accent-gold-sand)",
                        color: "var(--ink-dark)",
                      }}
                    >
                      <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{syncingQueue ? "Synchro…" : "Synchroniser"}</span>
                    </button>
                  )}
                </div>
                {syncReport && offlineQueue.length > 0 && (
                  <p className="mt-1.5 opacity-90">{syncReport}</p>
                )}
              </div>
            )}

            {/* Sélecteur de journée */}
            <div
              role="group"
              aria-label="Sélectionner la journée de contrôle"
              className="mt-6 grid grid-cols-2 gap-2.5"
            >
              {[
                {
                  day: 1 as const,
                  label: "Jour 1 · Défilé",
                  sub: "26 février 2027",
                },
                {
                  day: 2 as const,
                  label: "Jour 2 · Fashion Night",
                  sub: "27 février 2027",
                },
              ].map((item) => {
                const active = selectedDay === item.day;
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => {
                      setSelectedDay(item.day);
                      if (scanResult && scanResult.status !== "queued") {
                        void evaluateCode(scanResult.code, item.day, "check");
                      }
                    }}
                    aria-pressed={active}
                    className="tap-target flex flex-col items-start rounded-sm border p-3.5 text-left transition-colors"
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
                    <span className="text-sm font-bold">{item.label}</span>
                    <span className="text-xs opacity-85 tabular-nums">
                      {item.sub}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Zone caméra / scan */}
            <section
              aria-label="Zone de scan QR Code"
              className="mt-6 rounded-sm border p-5"
              style={{
                backgroundColor: "var(--bg-charcoal)",
                borderColor: "var(--line-dark)",
              }}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Camera
                    className="h-5 w-5 shrink-0"
                    style={{ color: "var(--accent-gold-sand)" }}
                    aria-hidden="true"
                  />
                  <h2 className="text-base font-semibold">Lecteur QR Code</h2>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (cameraActive) {
                      stopCamera();
                    } else {
                      setCameraActive(true);
                    }
                  }}
                  className="tap-target btn-secondary-dark rounded-sm px-3 py-1.5 text-xs"
                >
                  {cameraActive ? "Couper la caméra" : "Activer la caméra"}
                </button>
              </div>

              <div
                className="mt-4 flex flex-col items-center justify-center rounded-sm border border-dashed p-5 text-center"
                style={{
                  borderColor: cameraActive
                    ? "var(--accent-gold-sand)"
                    : "var(--line-dark)",
                  backgroundColor: "var(--bg-obsidian)",
                }}
              >
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    className="w-full max-w-[340px] aspect-square rounded-sm object-cover"
                  />
                ) : (
                  <QrCode
                    className="h-12 w-12 shrink-0"
                    style={{ color: "var(--ink-light-muted)" }}
                    aria-hidden="true"
                  />
                )}

                <p className="mt-3 text-sm" style={{ color: "var(--ink-light-muted)" }}>
                  {cameraNotice ||
                    (cameraActive
                      ? "Pointez la caméra vers le QR Code signé du participant."
                      : "Activez la caméra ou saisissez un code billet / payload QR ci-dessous.")}
                </p>

                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode("EFD-2027-0148");
                      void evaluateCode("EFD-2027-0148", selectedDay, "check");
                    }}
                    className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                    style={{
                      borderColor: "var(--state-valid)",
                      color: "var(--ink-light)",
                      backgroundColor: "rgba(30, 107, 72, 0.25)",
                    }}
                  >
                    Tester EFD-2027-0148
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode("EFD-2027-0031");
                      void evaluateCode("EFD-2027-0031", selectedDay, "check");
                    }}
                    className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                    style={{
                      borderColor: "var(--state-warn)",
                      color: "var(--ink-light)",
                      backgroundColor: "rgba(154, 91, 19, 0.25)",
                    }}
                  >
                    Tester déjà utilisé
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setManualCode("EFD1.ZmFrZQ.badsignature");
                      void evaluateCode("EFD1.ZmFrZQ.badsignature", selectedDay, "check");
                    }}
                    className="tap-target rounded-sm border px-3 py-2 text-xs font-semibold"
                    style={{
                      borderColor: "var(--state-error)",
                      color: "var(--ink-light)",
                      backgroundColor: "rgba(166, 38, 38, 0.25)",
                    }}
                  >
                    Tester QR falsifié
                  </button>
                </div>
              </div>

              {/* Saisie manuelle */}
              <form
                method="post"
                onSubmit={(e) => {
                  e.preventDefault();
                  void evaluateCode(manualCode, selectedDay, "check");
                }}
                className="mt-5"
              >
                <label htmlFor="manual-ticket-code" className="block text-sm font-medium">
                  Saisie manuelle du code billet ou contenu QR
                </label>
                <div className="mt-2 flex gap-2">
                  <input
                    id="manual-ticket-code"
                    type="text"
                    value={manualCode}
                    onChange={(e) => setManualCode(e.target.value)}
                    placeholder="Ex. EFD-2027-0148"
                    className="flex-1 min-h-[44px] rounded-sm border px-3 py-2 text-base tabular-nums"
                    style={{
                      borderColor: "var(--line-dark)",
                      backgroundColor: "var(--bg-obsidian)",
                      color: "var(--ink-light)",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={scanningBusy}
                    className="btn-primary-dark rounded-sm px-5 py-2.5 text-sm shrink-0"
                  >
                    {scanningBusy ? "…" : "Vérifier"}
                  </button>
                </div>
              </form>
            </section>

            {/* Résultat du contrôle */}
            {scanResult && (
              <section
                role="status"
                aria-live="polite"
                className="mt-6 rounded-sm border p-5"
                style={{
                  backgroundColor:
                    scanResult.status === "valid" || scanResult.status === "confirmed"
                      ? "var(--state-valid)"
                      : scanResult.status === "used" || scanResult.status === "queued"
                      ? "var(--state-warn)"
                      : "var(--state-error)",
                  borderColor: "rgba(255,255,255,0.25)",
                  color: "var(--bg-white)",
                }}
              >
                <div className="flex items-start gap-3">
                  {scanResult.status === "valid" || scanResult.status === "confirmed" ? (
                    <CheckCircle2 className="h-7 w-7 shrink-0" aria-hidden="true" />
                  ) : scanResult.status === "used" || scanResult.status === "queued" ? (
                    <AlertTriangle className="h-7 w-7 shrink-0" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-7 w-7 shrink-0" aria-hidden="true" />
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold tabular-nums opacity-90">
                      Code : {scanResult.code}
                    </p>
                    <h2 className="mt-0.5 text-xl font-bold">{scanResult.title}</h2>
                    <p className="mt-1.5 text-sm opacity-95">{scanResult.detail}</p>

                    {scanResult.status === "valid" && (
                      <button
                        type="button"
                        disabled={scanningBusy}
                        onClick={() =>
                          void evaluateCode(
                            manualCode.trim() || scanResult.code,
                            selectedDay,
                            "confirm"
                          )
                        }
                        className="tap-target mt-4 inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm font-bold"
                        style={{
                          backgroundColor: "var(--bg-white)",
                          color: "var(--ink-dark)",
                        }}
                      >
                        Valider l’entrée en base (Jour {selectedDay})
                      </button>
                    )}

                    {scanResult.status === "queued" &&
                      !scanResult.title.startsWith("Mis en file") && (
                        <button
                          type="button"
                          onClick={() =>
                            queueOfflineCheckin(
                              manualCode.trim() || scanResult.code,
                              selectedDay
                            )
                          }
                          className="tap-target mt-4 inline-flex items-center justify-center rounded-sm px-4 py-2.5 text-sm font-bold"
                          style={{
                            backgroundColor: "var(--bg-white)",
                            color: "var(--ink-dark)",
                          }}
                        >
                          Mettre en file locale (à synchroniser)
                        </button>
                      )}
                  </div>
                </div>
              </section>
            )}

            {/* Historique temps réel */}
            <section
              aria-label="Derniers contrôles enregistrés"
              className="mt-6 rounded-sm border p-5"
              style={{
                backgroundColor: "var(--bg-charcoal)",
                borderColor: "var(--line-dark)",
              }}
            >
              <h2 className="text-sm font-semibold">
                Journal récent des passages (base serveur)
              </h2>
              {history.length === 0 ? (
                <p className="mt-3 text-xs" style={{ color: "var(--ink-light-muted)" }}>
                  Aucun scan enregistré pour le moment.
                </p>
              ) : (
                <ul className="mt-3 divide-y" style={{ borderColor: "var(--line-dark)" }}>
                  {history.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 py-2.5 text-sm"
                      style={{ borderColor: "var(--line-dark)" }}
                    >
                      <div className="min-w-0">
                        <span className="font-semibold tabular-nums">{entry.code}</span>
                        <span
                          className="ml-2 text-xs"
                          style={{ color: "var(--ink-light-muted)" }}
                        >
                          Jour {entry.day} · {entry.gateName} · {entry.timeLabel}
                        </span>
                      </div>
                      <span
                        className="rounded-sm px-2.5 py-0.5 text-xs font-semibold shrink-0"
                        style={{
                          backgroundColor:
                            entry.status === "VALID"
                              ? "var(--state-valid)"
                              : entry.status === "ALREADY_USED"
                              ? "var(--state-warn)"
                              : "var(--state-error)",
                          color: "var(--bg-white)",
                        }}
                      >
                        {entry.status === "VALID"
                          ? "Valide"
                          : entry.status === "ALREADY_USED"
                          ? "Déjà utilisé"
                          : entry.status === "FORGED"
                          ? "Falsifié"
                          : "Invalide"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  );
}
