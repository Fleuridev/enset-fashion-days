"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  KeyRound,
  LogOut,
  Plus,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { formatFcfa } from "@/data/mock-data";

type AdminTab = "ventes" | "tirage" | "agents" | "scans" | "lieux";

interface OverviewData {
  staff: {
    id: string;
    code: string;
    displayName: string;
    role: string;
    gateLabel: string;
  };
  metrics: {
    ticketRevenue: number;
    tirageRevenue: number;
    standardCount: number;
    vipCount: number;
    pendingOrdersCount: number;
    day1Checkins: number;
    day2Checkins: number;
  };
  orders: Array<{
    id: string;
    orderRef: string;
    holder: string;
    phone: string;
    passType: string;
    quantity: number;
    totalFcfa: number;
    operator: string;
    status: string;
    ticketCodes: string[];
    createdAt: string;
  }>;
  tirageEntries: Array<{
    id: string;
    ticketNumber: string;
    participant: string;
    phone: string;
    tier: string;
    quantity: number;
    totalFcfa: number;
    operator: string;
    status: string;
    createdAt: string;
  }>;
  staffAccounts: Array<{
    id: string;
    code: string;
    displayName: string;
    role: string;
    gateLabel: string;
    isActive: boolean;
    activeSessionsCount: number;
    lastLoginAt: string | null;
  }>;
  scanLogs: Array<{
    id: string;
    scannedCode: string;
    day: number;
    status: string;
    detail: string;
    gateName: string;
    createdAt: string;
  }>;
  settings: Array<{
    key: string;
    value: string;
    confirmed: boolean;
  }>;
}

export default function AdminPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>("ventes");
  const [notice, setNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [loginCode, setLoginCode] = useState("");
  const [loginSecret, setLoginSecret] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginBusy, setLoginBusy] = useState(false);

  const [newAgentCode, setNewAgentCode] = useState("");
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentGate, setNewAgentGate] = useState("");
  const [newAgentPin, setNewAgentPin] = useState("");

  const [venueExpo, setVenueExpo] = useState("");
  const [venueShow, setVenueShow] = useState("");
  const [venuesConfirmed, setVenuesConfirmed] = useState(false);

  const fetchOverview = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/overview", { cache: "no-store" });
      if (res.status === 401 || res.status === 403) {
        setOverview(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as OverviewData;
      setOverview(data);
      const expo = data.settings.find((s) => s.key === "venue_expo");
      const show = data.settings.find((s) => s.key === "venue_show");
      if (expo) {
        setVenueExpo(expo.value);
        setVenuesConfirmed(expo.confirmed);
      }
      if (show) {
        setVenueShow(show.value);
      }
    } catch {
      setErrorMsg("Erreur lors du chargement des données d’administration.");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      try {
        const meRes = await fetch("/api/auth/me", { cache: "no-store" });
        if (cancelled) return;
        const meData = (await meRes.json()) as {
          authenticated?: boolean;
          staff?: { role?: string } | null;
        };
        if (meData.authenticated && meData.staff?.role === "ADMIN") {
          await fetchOverview();
        } else {
          setOverview(null);
        }
      } catch {
        setErrorMsg("Hors ligne : impossible de vérifier la session.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    void init();
    return () => {
      cancelled = true;
    };
  }, [fetchOverview]);

  const handleLogin = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoginError(null);
    setLoginBusy(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: loginCode,
          secret: loginSecret,
          portal: "admin",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setLoginError(data.error || "Accès refusé.");
        return;
      }
      setLoginSecret("");
      await fetchOverview();
    } catch {
      setLoginError("Serveur injoignable (vérifiez votre connexion).");
    } finally {
      setLoginBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setOverview(null);
  };

  const runAdminPatch = async (payload: Record<string, unknown>) => {
    setErrorMsg(null);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/overview", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as { error?: string; message?: string };
      if (!res.ok) {
        setErrorMsg(data.error || "Opération refusée.");
        return false;
      }
      if (data.message) setNotice(data.message);
      await fetchOverview();
      return true;
    } catch {
      setErrorMsg("Erreur réseau pendant la mise à jour.");
      return false;
    }
  };

  return (
    <main
      id="main-content"
      data-surface="light"
      className="flex-1 py-8 sm:py-10"
      style={{
        backgroundColor: "var(--bg-ivory)",
        color: "var(--ink-dark)",
      }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/staff"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Portail Staff</span>
          </Link>

          {overview && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => void fetchOverview()}
                className="btn-secondary-light inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Actualiser</span>
              </button>
              <a
                href="/api/admin/export"
                className="btn-primary-light inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs sm:text-sm"
              >
                <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Exporter CSV</span>
              </a>
              <button
                type="button"
                onClick={() => void handleLogout()}
                className="btn-secondary-light inline-flex items-center gap-1.5 rounded-sm px-3.5 py-2 text-xs font-semibold"
              >
                <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Déconnexion</span>
              </button>
            </div>
          )}
        </div>

        {loading ? (
          <div
            className="mt-8 rounded-sm border p-8 text-center text-sm"
            style={{ backgroundColor: "var(--bg-white)", borderColor: "var(--line-light)" }}
          >
            Vérification des droits administrateur…
          </div>
        ) : !overview ? (
          <section
            aria-label="Connexion administrateur"
            className="mx-auto mt-8 max-w-[460px] rounded-sm border p-6 sm:p-8"
            style={{
              backgroundColor: "var(--bg-white)",
              borderColor: "var(--line-light)",
            }}
          >
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "var(--accent-earth)" }}>
              <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              <span>Accès restreint · Comité MM-V</span>
            </div>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl font-bold">
              Portail Administration
            </h1>
            <p className="mt-1.5 text-sm" style={{ color: "var(--ink-dark-muted)" }}>
              Connectez-vous avec votre compte administrateur pour gérer commandes, tirages, lieux et postes de contrôle.
            </p>

            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-code" className="block text-sm font-semibold">
                  Identifiant administrateur
                </label>
                <input
                  id="admin-code"
                  type="text"
                  required
                  autoComplete="username"
                  value={loginCode}
                  onChange={(e) => setLoginCode(e.target.value)}
                  placeholder="ADMIN-MMV"
                  className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base uppercase"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-ivory)",
                    color: "var(--ink-dark)",
                  }}
                />
              </div>

              <div>
                <label htmlFor="admin-secret" className="block text-sm font-semibold">
                  Mot de passe
                </label>
                <input
                  id="admin-secret"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginSecret}
                  onChange={(e) => setLoginSecret(e.target.value)}
                  placeholder="Mot de passe administrateur"
                  className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-ivory)",
                    color: "var(--ink-dark)",
                  }}
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="rounded-sm p-3 text-sm font-medium"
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
                disabled={loginBusy}
                className="btn-primary-light flex w-full items-center justify-center gap-2 rounded-sm px-5 py-3 text-base"
              >
                <KeyRound className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loginBusy ? "Connexion…" : "Accéder à l’administration"}</span>
              </button>
            </form>
          </section>
        ) : (
          <>
            <div className="mt-2">
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Administration · ENSET Fashion Days
              </h1>
              <p className="mt-1 text-sm" style={{ color: "var(--ink-dark-muted)" }}>
                Connecté en tant que <strong>{overview.staff.displayName}</strong> ({overview.staff.code}) · Paiement FedaPay non encore activé.
              </p>
            </div>

            {notice && (
              <p
                role="status"
                className="mt-4 flex items-center gap-2 rounded-sm border px-4 py-2.5 text-sm font-medium"
                style={{
                  backgroundColor: "var(--bg-white)",
                  borderColor: "var(--state-valid)",
                  color: "var(--state-valid)",
                }}
              >
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{notice}</span>
              </p>
            )}

            {errorMsg && (
              <p
                role="alert"
                className="mt-4 rounded-sm px-4 py-2.5 text-sm font-medium"
                style={{
                  backgroundColor: "var(--state-error)",
                  color: "var(--bg-white)",
                }}
              >
                {errorMsg}
              </p>
            )}

            {/* Bandeau métriques temps réel */}
            <div
              className="mt-6 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rounded-sm border"
              style={{
                backgroundColor: "var(--bg-white)",
                borderColor: "var(--line-light)",
              }}
            >
              <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                  Total billetterie confirmée
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: "var(--accent-forest)" }}>
                  {formatFcfa(overview.metrics.ticketRevenue)}
                </p>
                <p className="mt-0.5 text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                  {overview.metrics.pendingOrdersCount} en attente de validation
                </p>
              </div>

              <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                  Pass Standard / VIP actifs
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums">
                  {overview.metrics.standardCount} / {overview.metrics.vipCount}
                </p>
                <p className="mt-0.5 text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                  2 000 F · 5 000 F
                </p>
              </div>

              <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                  Contrôles entrées
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums">
                  J1: {overview.metrics.day1Checkins} · J2: {overview.metrics.day2Checkins}
                </p>
                <p className="mt-0.5 text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                  Scans validés en base
                </p>
              </div>

              <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
                <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                  Tirage gagnant
                </p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: "var(--accent-earth)" }}>
                  {formatFcfa(overview.metrics.tirageRevenue)}
                </p>
                <p className="mt-0.5 text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                  {overview.tirageEntries.length} participations
                </p>
              </div>
            </div>

            {/* Onglets */}
            <div
              role="tablist"
              aria-label="Sections d’administration"
              className="mt-7 flex flex-wrap gap-2 border-b pb-3"
              style={{ borderColor: "var(--line-light)" }}
            >
              {(
                [
                  { id: "ventes", label: "Commandes & Billets" },
                  { id: "tirage", label: "Tirage gagnant" },
                  { id: "agents", label: "Postes & Agents" },
                  { id: "scans", label: "Journal des scans" },
                  { id: "lieux", label: "Lieux événement" },
                ] as const
              ).map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setActiveTab(tab.id)}
                    className="tap-target rounded-sm border px-4 py-2 text-sm font-semibold"
                    style={{
                      backgroundColor: active ? "var(--ink-dark)" : "var(--bg-white)",
                      color: active ? "var(--accent-gold-sand)" : "var(--ink-dark)",
                      borderColor: active ? "var(--ink-dark)" : "var(--line-light)",
                    }}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Contenu actif */}
            <div
              className="mt-6 rounded-sm border overflow-hidden"
              style={{
                backgroundColor: "var(--bg-white)",
                borderColor: "var(--line-light)",
              }}
            >
              {activeTab === "ventes" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead
                      className="border-b"
                      style={{
                        backgroundColor: "var(--bg-greige)",
                        borderColor: "var(--line-light)",
                      }}
                    >
                      <tr>
                        <th className="px-4 py-3 font-semibold">Référence</th>
                        <th className="px-4 py-3 font-semibold">Participant</th>
                        <th className="px-4 py-3 font-semibold">Pass / Qté</th>
                        <th className="px-4 py-3 font-semibold">Montant</th>
                        <th className="px-4 py-3 font-semibold">Statut</th>
                        <th className="px-4 py-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                      {overview.orders.map((order) => (
                        <tr key={order.id} style={{ borderColor: "var(--line-light)" }}>
                          <td className="px-4 py-3 font-semibold tabular-nums">
                            <div>{order.orderRef}</div>
                            {order.ticketCodes.length > 0 && (
                              <div className="mt-1 flex flex-wrap gap-1.5">
                                {order.ticketCodes.map((tc) => (
                                  <Link
                                    key={tc}
                                    href={`/ticket/${tc}`}
                                    className="text-xs underline"
                                    style={{ color: "var(--accent-forest)" }}
                                  >
                                    {tc}
                                  </Link>
                                ))}
                              </div>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{order.holder}</div>
                            <div className="text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                              {order.phone} · {order.operator}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {order.passType === "vip" ? "VIP" : "Standard"} × {order.quantity}
                          </td>
                          <td className="px-4 py-3 font-bold tabular-nums">
                            {formatFcfa(order.totalFcfa)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className="inline-flex rounded-sm px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                backgroundColor:
                                  order.status === "CANCELLED"
                                    ? "var(--state-error)"
                                    : order.status === "PENDING_PAYMENT"
                                    ? "var(--state-warn)"
                                    : "var(--state-valid)",
                                color: "var(--bg-white)",
                              }}
                            >
                              {order.status === "PENDING_PAYMENT"
                                ? "En attente"
                                : order.status === "CANCELLED"
                                ? "Annulé"
                                : "Confirmé (test)"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              {order.status === "PENDING_PAYMENT" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAdminPatch({
                                      action: "confirm_order",
                                      orderId: order.id,
                                    })
                                  }
                                  className="rounded-sm px-2.5 py-1 text-xs font-bold"
                                  style={{
                                    backgroundColor: "var(--accent-forest)",
                                    color: "var(--bg-white)",
                                  }}
                                >
                                  Émettre billets
                                </button>
                              )}
                              {order.status !== "CANCELLED" && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    void runAdminPatch({
                                      action: "cancel_order",
                                      orderId: order.id,
                                    })
                                  }
                                  className="rounded-sm border px-2.5 py-1 text-xs font-semibold"
                                  style={{ borderColor: "var(--line-light)" }}
                                >
                                  Annuler
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "tirage" && (
                <div className="overflow-x-auto">
                  <div
                    className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
                    style={{ borderColor: "var(--line-light)" }}
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 shrink-0" style={{ color: "var(--accent-earth)" }} aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold">
                        Participations Tirage gagnant (200 F / 500 F)
                      </h2>
                    </div>
                  </div>
                  <table className="w-full text-left text-sm">
                    <thead
                      className="border-b"
                      style={{
                        backgroundColor: "var(--bg-greige)",
                        borderColor: "var(--line-light)",
                      }}
                    >
                      <tr>
                        <th className="px-4 py-3 font-semibold">N° Tirage</th>
                        <th className="px-4 py-3 font-semibold">Participant</th>
                        <th className="px-4 py-3 font-semibold">Formule</th>
                        <th className="px-4 py-3 font-semibold">Qté</th>
                        <th className="px-4 py-3 font-semibold">Montant</th>
                        <th className="px-4 py-3 font-semibold">Statut</th>
                        <th className="px-4 py-3 font-semibold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                      {overview.tirageEntries.map((entry) => (
                        <tr key={entry.id} style={{ borderColor: "var(--line-light)" }}>
                          <td className="px-4 py-3 font-semibold tabular-nums">{entry.ticketNumber}</td>
                          <td className="px-4 py-3">
                            <div className="font-medium">{entry.participant}</div>
                            <div className="text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                              {entry.phone} · {entry.operator}
                            </div>
                          </td>
                          <td className="px-4 py-3 font-semibold">
                            {entry.tier === "premium" ? "Premium (500 F · VIP)" : "Standard (200 F)"}
                          </td>
                          <td className="px-4 py-3 tabular-nums">{entry.quantity}</td>
                          <td className="px-4 py-3 font-bold tabular-nums">
                            {formatFcfa(entry.totalFcfa)}
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className="inline-flex rounded-sm px-2.5 py-0.5 text-xs font-bold"
                              style={{
                                backgroundColor:
                                  entry.status === "PENDING_PAYMENT"
                                    ? "var(--state-warn)"
                                    : "var(--state-valid)",
                                color: "var(--bg-white)",
                              }}
                            >
                              {entry.status === "PENDING_PAYMENT" ? "En attente" : "Enregistré"}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            {entry.status === "PENDING_PAYMENT" ? (
                              <button
                                type="button"
                                onClick={() =>
                                  void runAdminPatch({
                                    action: "confirm_tirage",
                                    entryId: entry.id,
                                  })
                                }
                                className="rounded-sm px-2.5 py-1 text-xs font-bold"
                                style={{
                                  backgroundColor: "var(--accent-forest)",
                                  color: "var(--bg-white)",
                                }}
                              >
                                Confirmer
                              </button>
                            ) : (
                              <span className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                                Validé
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {activeTab === "agents" && (
                <div className="p-5 sm:p-6 space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4" style={{ borderColor: "var(--line-light)" }}>
                    <div>
                      <h2 className="font-display text-xl font-bold">
                        Postes de contrôle &amp; révocation de session
                      </h2>
                      <p className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                        Créez un poste agent avec PIN ou coupez immédiatement ses sessions en cas de téléphone perdu.
                      </p>
                    </div>
                    <Link
                      href="/controle"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4"
                      style={{ color: "var(--accent-forest)" }}
                    >
                      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Ouvrir le scanner /controle
                    </Link>
                  </div>

                  {/* Création d'un nouvel agent */}
                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      const ok = await runAdminPatch({
                        action: "create_agent",
                        code: newAgentCode,
                        displayName: newAgentName,
                        gateLabel: newAgentGate,
                        pin: newAgentPin,
                      });
                      if (ok) {
                        setNewAgentCode("");
                        setNewAgentName("");
                        setNewAgentGate("");
                        setNewAgentPin("");
                      }
                    }}
                    className="grid grid-cols-1 gap-3 sm:grid-cols-5 rounded-sm border p-4"
                    style={{ backgroundColor: "var(--bg-ivory)", borderColor: "var(--line-light)" }}
                  >
                    <input
                      type="text"
                      required
                      value={newAgentCode}
                      onChange={(e) => setNewAgentCode(e.target.value)}
                      placeholder="Identifiant (ex. PORTE-B)"
                      className="min-h-[44px] rounded-sm border px-3 py-2 text-sm uppercase"
                      style={{ borderColor: "var(--line-light)", backgroundColor: "var(--bg-white)" }}
                    />
                    <input
                      type="text"
                      required
                      value={newAgentName}
                      onChange={(e) => setNewAgentName(e.target.value)}
                      placeholder="Nom agent"
                      className="min-h-[44px] rounded-sm border px-3 py-2 text-sm"
                      style={{ borderColor: "var(--line-light)", backgroundColor: "var(--bg-white)" }}
                    />
                    <input
                      type="text"
                      required
                      value={newAgentGate}
                      onChange={(e) => setNewAgentGate(e.target.value)}
                      placeholder="Nom de la porte"
                      className="min-h-[44px] rounded-sm border px-3 py-2 text-sm"
                      style={{ borderColor: "var(--line-light)", backgroundColor: "var(--bg-white)" }}
                    />
                    <input
                      type="password"
                      required
                      minLength={4}
                      value={newAgentPin}
                      onChange={(e) => setNewAgentPin(e.target.value)}
                      placeholder="PIN (min 4)"
                      className="min-h-[44px] rounded-sm border px-3 py-2 text-sm"
                      style={{ borderColor: "var(--line-light)", backgroundColor: "var(--bg-white)" }}
                    />
                    <button
                      type="submit"
                      className="btn-primary-light inline-flex items-center justify-center gap-1.5 rounded-sm px-4 py-2 text-sm"
                    >
                      <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Ajouter</span>
                    </button>
                  </form>

                  <ul className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                    {overview.staffAccounts.map((ag) => (
                      <li
                        key={ag.id}
                        className="py-3.5 flex flex-wrap items-center justify-between gap-3"
                        style={{ borderColor: "var(--line-light)" }}
                      >
                        <div>
                          <p className="font-semibold">
                            {ag.displayName}{" "}
                            <span className="text-xs font-bold tabular-nums opacity-75">
                              ({ag.code})
                            </span>
                          </p>
                          <p className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                            {ag.role} · {ag.gateLabel} · {ag.activeSessionsCount} session(s) active(s)
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          {ag.activeSessionsCount > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                void runAdminPatch({
                                  action: "revoke_sessions",
                                  staffId: ag.id,
                                })
                              }
                              className="rounded-sm border px-2.5 py-1.5 text-xs font-semibold"
                              style={{
                                borderColor: "var(--state-warn)",
                                color: "var(--state-warn)",
                              }}
                            >
                              Couper sessions
                            </button>
                          )}

                          {ag.id !== overview.staff.id && (
                            <button
                              type="button"
                              onClick={() =>
                                void runAdminPatch({
                                  action: "toggle_staff",
                                  staffId: ag.id,
                                })
                              }
                              className="rounded-sm px-3 py-1.5 text-xs font-bold"
                              style={{
                                backgroundColor: ag.isActive
                                  ? "var(--state-valid)"
                                  : "var(--state-error)",
                                color: "var(--bg-white)",
                              }}
                            >
                              {ag.isActive ? "Actif (Désactiver)" : "Désactivé (Réactiver)"}
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {activeTab === "scans" && (
                <div className="p-5 sm:p-6">
                  <div className="flex items-center gap-2 pb-4 border-b" style={{ borderColor: "var(--line-light)" }}>
                    <ShieldAlert className="h-5 w-5 shrink-0" style={{ color: "var(--accent-earth)" }} aria-hidden="true" />
                    <h2 className="font-display text-xl font-bold">
                      Audit des contrôles d’entrée ({overview.scanLogs.length} derniers)
                    </h2>
                  </div>

                  {overview.scanLogs.length === 0 ? (
                    <p className="py-6 text-sm" style={{ color: "var(--ink-dark-muted)" }}>
                      Aucun scan enregistré pour le moment.
                    </p>
                  ) : (
                    <ul className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                      {overview.scanLogs.map((log) => (
                        <li
                          key={log.id}
                          className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                          style={{ borderColor: "var(--line-light)" }}
                        >
                          <div>
                            <span className="font-bold tabular-nums">{log.scannedCode}</span>
                            <span className="ml-2 text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                              Jour {log.day} · {log.gateName} ·{" "}
                              {new Date(log.createdAt).toLocaleString("fr-FR")}
                            </span>
                            <p className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                              {log.detail}
                            </p>
                          </div>
                          <span
                            className="rounded-sm px-2.5 py-0.5 text-xs font-bold"
                            style={{
                              backgroundColor:
                                log.status === "VALID"
                                  ? "var(--state-valid)"
                                  : log.status === "ALREADY_USED"
                                  ? "var(--state-warn)"
                                  : "var(--state-error)",
                              color: "var(--bg-white)",
                            }}
                          >
                            {log.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}

              {activeTab === "lieux" && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    await runAdminPatch({
                      action: "update_venues",
                      venueExpo,
                      venueShow,
                      confirmed: venuesConfirmed,
                    });
                  }}
                  className="p-5 sm:p-6 space-y-4"
                >
                  <h2 className="font-display text-xl font-bold">
                    Statut des lieux officiels
                  </h2>
                  <p className="text-sm" style={{ color: "var(--ink-dark-muted)" }}>
                    Enregistrez les lieux validés par le comité dès qu’ils sont confirmés.
                  </p>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="venue-expo" className="block text-sm font-semibold">
                        Lieu Exposition (26 février)
                      </label>
                      <input
                        id="venue-expo"
                        type="text"
                        required
                        value={venueExpo}
                        onChange={(e) => setVenueExpo(e.target.value)}
                        className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base"
                        style={{ borderColor: "var(--line-light)" }}
                      />
                    </div>

                    <div>
                      <label htmlFor="venue-show" className="block text-sm font-semibold">
                        Lieu Défilé &amp; Fashion Night
                      </label>
                      <input
                        id="venue-show"
                        type="text"
                        required
                        value={venueShow}
                        onChange={(e) => setVenueShow(e.target.value)}
                        className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3 py-2 text-base"
                        style={{ borderColor: "var(--line-light)" }}
                      />
                    </div>
                  </div>

                  <label className="flex items-center gap-2.5 text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={venuesConfirmed}
                      onChange={(e) => setVenuesConfirmed(e.target.checked)}
                      className="h-4 w-4"
                    />
                    <span>Lieux officiellement confirmés par le comité</span>
                  </label>

                  <button
                    type="submit"
                    className="btn-primary-light inline-flex items-center justify-center rounded-sm px-5 py-2.5 text-sm"
                  >
                    Enregistrer les lieux
                  </button>
                </form>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
