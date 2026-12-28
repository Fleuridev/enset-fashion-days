"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Clock, Search, Ticket } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { formatFcfa, type PassCategory } from "@/data/mock-data";

interface LookupTicketItem {
  code: string;
  holderFirstName: string;
  holderLastName: string;
  passType: PassCategory;
  amountFcfa: number;
  orderRef: string;
  orderStatus: string;
  isValid: boolean;
  day1UsedAt: string | null;
  day2UsedAt: string | null;
}

interface PendingOrderItem {
  orderRef: string;
  holderName: string;
  passType: PassCategory;
  quantity: number;
  totalFcfa: number;
  status: string;
}

const DEMO_CODES = ["EFD-2027-0148", "EFD-2027-0092", "EFD-2027-0031"] as const;

export default function RetrieveTicketPage() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [tickets, setTickets] = useState<LookupTicketItem[]>([]);
  const [pendingOrders, setPendingOrders] = useState<PendingOrderItem[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const runLookup = async (rawQuery: string) => {
    const cleaned = rawQuery.trim();
    if (!cleaned) {
      setTickets([]);
      setPendingOrders([]);
      setNotFound(true);
      setErrorMsg(null);
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setNotFound(false);
    try {
      const res = await fetch(
        `/api/tickets/lookup?q=${encodeURIComponent(cleaned)}`,
        { cache: "no-store" }
      );
      const data = (await res.json()) as {
        error?: string;
        tickets?: LookupTicketItem[];
        pendingOrders?: PendingOrderItem[];
      };

      if (!res.ok) {
        setErrorMsg(data.error || "Erreur lors de la recherche.");
        setTickets([]);
        setPendingOrders([]);
        return;
      }

      if (!Array.isArray(data.tickets) || !Array.isArray(data.pendingOrders)) {
        setErrorMsg("Format de réponse invalide reçu du serveur.");
        setTickets([]);
        setPendingOrders([]);
        return;
      }

      const foundTickets = data.tickets;
      const foundPending = data.pendingOrders;
      setTickets(foundTickets);
      setPendingOrders(foundPending);
      setNotFound(foundTickets.length === 0 && foundPending.length === 0);
    } catch {
      setErrorMsg("Impossible de joindre le serveur back-end.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void runLookup(query);
  };

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        data-surface="light"
        className="flex-1 py-12 sm:py-16"
        style={{
          backgroundColor: "var(--bg-ivory)",
          color: "var(--ink-dark)",
        }}
      >
        <div className="mx-auto max-w-[680px] px-4 sm:px-6">
          <Link
            href="/#billetterie"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--ink-dark)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à la billetterie</span>
          </Link>

          <h1 className="mt-4 font-display text-3xl sm:text-4xl font-semibold">
            Retrouver mon ticket
          </h1>
          <p
            className="mt-2 text-base"
            style={{ color: "var(--ink-dark-muted)" }}
          >
            Saisissez votre référence de billet (ex.{" "}
            <span className="tabular-nums font-semibold">EFD-2027-0148</span>), votre référence de commande ou votre numéro de téléphone.
          </p>

          <form
            method="post"
            onSubmit={handleSearch}
            className="mt-6 rounded-sm border p-5 sm:p-6"
            style={{
              backgroundColor: "var(--bg-white)",
              borderColor: "var(--line-light)",
            }}
          >
            <label htmlFor="lookup-query" className="block text-sm font-semibold">
              Référence billet, commande ou téléphone
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id="lookup-query"
                name="query"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="EFD-2027-0148 ou +229 01 97 44 12 30"
                className="flex-1 min-h-[44px] rounded-sm border px-3 py-2 text-base"
                style={{
                  borderColor: "var(--line-light)",
                  backgroundColor: "var(--bg-ivory)",
                  color: "var(--ink-dark)",
                }}
              />
              <button
                type="submit"
                disabled={loading}
                className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-base shrink-0"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{loading ? "Recherche…" : "Rechercher"}</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span style={{ color: "var(--ink-dark-muted)" }}>
                Exemples en base :
              </span>
              {DEMO_CODES.map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setQuery(code);
                    void runLookup(code);
                  }}
                  className="tap-target rounded-sm border px-2.5 py-1 font-medium tabular-nums"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-ivory)",
                  }}
                >
                  {code}
                </button>
              ))}
            </div>
          </form>

          {errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-sm p-4 text-sm font-medium"
              style={{
                backgroundColor: "var(--state-error)",
                color: "var(--bg-white)",
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {notFound && !errorMsg && (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2 rounded-sm p-4 text-sm font-medium"
              style={{
                backgroundColor: "var(--state-error)",
                color: "var(--bg-white)",
              }}
            >
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Aucun billet trouvé dans la base pour cette recherche. Vérifiez votre référence ou saisissez un numéro à 8+ chiffres.
              </span>
            </div>
          )}

          {tickets.length > 0 && (
            <div className="mt-6 space-y-4">
              {tickets.map((result) => (
                <div
                  key={result.code}
                  className="rounded-sm border p-5 sm:p-6"
                  style={{
                    backgroundColor: "var(--bg-white)",
                    borderColor: result.isValid
                      ? "var(--state-valid)"
                      : "var(--state-error)",
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p
                        className="text-xs font-semibold"
                        style={{
                          color: result.isValid
                            ? "var(--state-valid)"
                            : "var(--state-error)",
                        }}
                      >
                        {result.isValid
                          ? "Billet retrouvé"
                          : "Billet annulé / invalide"}
                      </p>
                      <h2 className="mt-1 font-display text-2xl font-semibold">
                        {result.holderFirstName} {result.holderLastName}
                      </h2>
                      <p
                        className="text-sm tabular-nums"
                        style={{ color: "var(--ink-dark-muted)" }}
                      >
                        {result.code} ·{" "}
                        {result.passType === "vip" ? "Pass VIP" : "Pass Standard"} (
                        {formatFcfa(result.amountFcfa)})
                      </p>
                    </div>

                    <Link
                      href={`/ticket/${result.code}`}
                      className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm"
                    >
                      <Ticket className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Ouvrir mon billet QR</span>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}

          {pendingOrders.length > 0 && (
            <div className="mt-6 space-y-3">
              {pendingOrders.map((order) => (
                <div
                  key={order.orderRef}
                  className="rounded-sm border p-5"
                  style={{
                    backgroundColor: "var(--bg-white)",
                    borderColor: "var(--state-warn)",
                  }}
                >
                  <div className="flex items-start gap-2.5">
                    <Clock
                      className="h-5 w-5 shrink-0 mt-0.5"
                      style={{ color: "var(--state-warn)" }}
                      aria-hidden="true"
                    />
                    <div>
                      <p
                        className="text-xs font-bold"
                        style={{ color: "var(--state-warn)" }}
                      >
                        Réservation en attente de paiement / validation
                      </p>
                      <h2 className="mt-1 font-display text-lg font-bold">
                        {order.holderName} · {order.orderRef}
                      </h2>
                      <p
                        className="mt-1 text-sm tabular-nums"
                        style={{ color: "var(--ink-dark-muted)" }}
                      >
                        {order.quantity} ×{" "}
                        {order.passType === "vip" ? "Pass VIP" : "Pass Standard"} (
                        {formatFcfa(order.totalFcfa)}). Les billets QR seront émis dès confirmation.
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
