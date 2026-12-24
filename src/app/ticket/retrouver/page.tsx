"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowLeft, Search, Ticket } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import { DEMO_TICKETS, formatFcfa, type DemoTicketRecord } from "@/data/mock-data";

export default function RetrieveTicketPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<DemoTicketRecord | null>(null);
  const [notFound, setNotFound] = useState(false);

  const uniqueTickets = Object.values(DEMO_TICKETS).filter(
    (ticket, index, arr) =>
      arr.findIndex((t) => t.code === ticket.code) === index
  );

  const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = query.trim().toLowerCase();
    if (!cleaned) {
      setResult(null);
      setNotFound(true);
      return;
    }

    const digits = cleaned.replace(/\D/g, "");
    const match = uniqueTickets.find(
      (ticket) =>
        ticket.code.toLowerCase() === cleaned ||
        ticket.orderRef.toLowerCase() === cleaned ||
        (digits.length >= 6 && ticket.phone.replace(/\D/g, "").includes(digits))
    );

    if (match) {
      setResult(match);
      setNotFound(false);
    } else {
      setResult(null);
      setNotFound(true);
    }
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
            Saisissez votre référence de billet (ex. <span className="tabular-nums font-semibold">EFD-2027-0148</span>) ou votre numéro de téléphone utilisé lors de la commande.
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
              Référence billet ou téléphone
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
                className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-base shrink-0"
              >
                <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Rechercher</span>
              </button>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
              <span style={{ color: "var(--ink-dark-muted)" }}>
                Exemples démo :
              </span>
              {uniqueTickets.map((t) => (
                <button
                  key={t.code}
                  type="button"
                  onClick={() => {
                    setQuery(t.code);
                    setResult(t);
                    setNotFound(false);
                  }}
                  className="tap-target rounded-sm border px-2.5 py-1 font-medium tabular-nums"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-ivory)",
                  }}
                >
                  {t.code}
                </button>
              ))}
            </div>
          </form>

          {notFound && (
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
                Aucun billet trouvé dans la base de démonstration pour cette recherche. Essayez EFD-2027-0148 ou EFD-2027-0092.
              </span>
            </div>
          )}

          {result && (
            <div
              className="mt-6 rounded-sm border p-5 sm:p-6"
              style={{
                backgroundColor: "var(--bg-white)",
                borderColor: "var(--state-valid)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "var(--state-valid)" }}
                  >
                    Billet retrouvé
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
          )}
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
