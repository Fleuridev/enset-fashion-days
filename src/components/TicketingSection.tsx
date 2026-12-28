"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Crown,
  Minus,
  Plus,
  Search,
  Share2,
  Smartphone,
  Ticket,
} from "lucide-react";
import {
  PASS_OPTIONS,
  formatFcfa,
  type PassCategory,
} from "@/data/mock-data";

type MobileMoneyNetwork = "MTN MoMo" | "Moov Money" | "Celtiis Cash";

export function TicketingSection() {
  const [selectedPass, setSelectedPass] = useState<PassCategory>("standard");
  const [quantity, setQuantity] = useState<number>(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [network, setNetwork] = useState<MobileMoneyNetwork>("MTN MoMo");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<"reserve" | "sandbox" | null>(null);
  const [orderResult, setOrderResult] = useState<{
    orderRef: string;
    status: string;
    totalFcfa: number;
    tickets: Array<{ code: string; passType: string; amountFcfa: number }>;
  } | null>(null);

  const activePass =
    PASS_OPTIONS.find((item) => item.id === selectedPass) ?? PASS_OPTIONS[0];
  const totalFcfa = activePass.priceFcfa * quantity;

  const submitOrder = async (mode: "reserve" | "sandbox") => {
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanPhone = phone.trim();

    if (!cleanFirst || !cleanLast) {
      setErrorMessage("Veuillez renseigner votre prénom et votre nom.");
      return;
    }

    if (cleanPhone.replace(/\D/g, "").length < 8) {
      setErrorMessage(
        "Veuillez saisir un numéro de téléphone Mobile Money valide (au moins 8 chiffres)."
      );
      return;
    }

    setErrorMessage(null);
    setSubmitting(mode);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: cleanFirst,
          lastName: cleanLast,
          phone: cleanPhone,
          email: email.trim(),
          passType: selectedPass,
          quantity,
          operator: network,
          mode,
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        order?: { orderRef: string; status: string; totalFcfa: number };
        tickets?: Array<{ code: string; passType: string; amountFcfa: number }>;
      };
      if (!response.ok || !data.order) {
        setErrorMessage(
          data.error || "Erreur lors de l’enregistrement de la commande."
        );
        return;
      }
      if (data.order.status === "CONFIRMED_SANDBOX" && !Array.isArray(data.tickets)) {
        setErrorMessage("Réponse incomplète du serveur lors de l’émission des billets.");
        return;
      }
      setOrderResult({
        orderRef: data.order.orderRef,
        status: data.order.status,
        totalFcfa: data.order.totalFcfa,
        tickets: Array.isArray(data.tickets) ? data.tickets : [],
      });
    } catch {
      setErrorMessage("Impossible de joindre le serveur back-end.");
    } finally {
      setSubmitting(null);
    }
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void submitOrder("sandbox");
  };

  return (
    <section
      id="billetterie"
      data-surface="light"
      className="border-b py-10 sm:py-16 lg:py-24"
      style={{
        backgroundColor: "var(--bg-greige)",
        color: "var(--ink-dark)",
        borderColor: "var(--line-light)",
      }}
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--accent-earth)" }}
            >
              Billetterie officielle · Tome 1
            </p>
            <h2 className="mt-1.5 font-display text-2xl sm:text-4xl lg:text-5xl leading-[1.06] font-bold tracking-tight">
              Prenez votre invitation gala
            </h2>
          </div>

          <p
            className="text-xs sm:text-base max-w-md"
            style={{ color: "var(--ink-dark-muted)" }}
          >
            Un seul billet donne accès au Défilé (26 fév.) et à la Fashion Night (27 fév. 2027).
          </p>
        </div>

        <form
          method="post"
          onSubmit={handleSubmit}
          noValidate
          className="mt-7 lg:mt-11 grid grid-cols-1 gap-6 lg:gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]"
        >
          {/* Colonne gauche : Pass côte-à-côte dès mobile + quantité + coordonnées */}
          <div className="space-y-6 lg:space-y-8 min-w-0">
            <fieldset>
              <legend className="text-sm sm:text-base font-bold">
                1. Choisissez votre pass 2 jours
              </legend>

              <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4">
                {PASS_OPTIONS.map((option) => {
                  const chosen = option.id === selectedPass;
                  const isVip = option.id === "vip";

                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setSelectedPass(option.id);
                        setOrderResult(null);
                      }}
                      aria-pressed={chosen}
                      data-surface={isVip ? "dark" : "light"}
                      className="card-interactive relative flex min-w-0 flex-col justify-between rounded-sm border p-3.5 sm:p-6 text-left"
                      style={{
                        backgroundColor: isVip
                          ? "var(--bg-obsidian)"
                          : "var(--bg-white)",
                        color: isVip ? "var(--ink-light)" : "var(--ink-dark)",
                        borderColor: chosen
                          ? isVip
                            ? "var(--accent-gold-sand)"
                            : "var(--accent-forest)"
                          : isVip
                          ? "var(--line-gold)"
                          : "var(--line-light)",
                        borderWidth: chosen ? "2px" : "1px",
                      }}
                    >
                      <div>
                        <div className="flex w-full items-start justify-between gap-1.5">
                          <div className="min-w-0">
                            <p
                              className="font-editorial text-xs sm:text-sm italic font-medium truncate"
                              style={{
                                color: isVip
                                  ? "var(--accent-gold-sand)"
                                  : "var(--accent-earth)",
                              }}
                            >
                              {option.subtitle}
                            </p>
                            <span className="mt-0.5 block font-display text-base sm:text-xl xl:text-2xl font-bold leading-tight">
                              {option.name}
                            </span>
                          </div>

                          {chosen ? (
                            <span
                              className="inline-flex items-center gap-1 rounded-sm px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-bold shrink-0"
                              style={{
                                backgroundColor: isVip
                                  ? "var(--accent-gold-sand)"
                                  : "var(--accent-forest)",
                                color: isVip
                                  ? "var(--ink-dark)"
                                  : "var(--bg-white)",
                              }}
                            >
                              <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                              <span className="hidden sm:inline">Choisi</span>
                            </span>
                          ) : isVip ? (
                            <Crown
                              className="h-4 w-4 sm:h-5 sm:w-5 shrink-0"
                              style={{ color: "var(--accent-gold-sand)" }}
                              aria-hidden="true"
                            />
                          ) : null}
                        </div>

                        <p
                          className="mt-3 sm:mt-5 text-lg sm:text-2xl xl:text-[1.65rem] font-extrabold tabular-nums whitespace-nowrap"
                          style={{
                            color: isVip
                              ? "var(--accent-gold-sand)"
                              : "var(--ink-dark)",
                          }}
                        >
                          {formatFcfa(option.priceFcfa)}
                        </p>
                      </div>

                      <p
                        className="mt-3 sm:mt-5 border-t pt-2.5 sm:pt-3.5 text-[11px] sm:text-sm leading-snug"
                        style={{
                          borderColor: isVip
                            ? "var(--line-dark)"
                            : "var(--line-light)",
                          color: isVip
                            ? "var(--ink-light-muted)"
                            : "var(--ink-dark-muted)",
                        }}
                      >
                        {option.quotaLabel} · Défilé &amp; Fashion Night
                      </p>
                    </button>
                  );
                })}
              </div>
            </fieldset>

            {/* Quantité */}
            <div
              className="flex flex-wrap items-center justify-between gap-3 border-y py-4"
              style={{ borderColor: "var(--line-light)" }}
            >
              <div>
                <p className="text-sm sm:text-base font-bold">
                  2. Nombre de tickets
                </p>
                <p
                  className="text-xs sm:text-sm"
                  style={{ color: "var(--ink-dark-muted)" }}
                >
                  Jusqu’à 10 billets par commande.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setQuantity((q) => Math.max(1, q - 1));
                    setOrderResult(null);
                  }}
                  disabled={quantity <= 1}
                  aria-label="Diminuer le nombre de tickets"
                  className="tap-target inline-flex items-center justify-center rounded-sm border disabled:opacity-40"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-white)",
                    color: "var(--ink-dark)",
                  }}
                >
                  <Minus className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>

                <span
                  aria-live="polite"
                  className="min-w-[2.5rem] text-center text-xl sm:text-2xl font-extrabold tabular-nums"
                >
                  {quantity}
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setQuantity((q) => Math.min(10, q + 1));
                    setOrderResult(null);
                  }}
                  disabled={quantity >= 10}
                  aria-label="Augmenter le nombre de tickets"
                  className="tap-target inline-flex items-center justify-center rounded-sm border disabled:opacity-40"
                  style={{
                    borderColor: "var(--line-light)",
                    backgroundColor: "var(--bg-white)",
                    color: "var(--ink-dark)",
                  }}
                >
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Coordonnées du participant */}
            <div>
              <h3 className="text-sm sm:text-base font-bold">
                3. Vos coordonnées (inscrites sur le billet)
              </h3>

              <div className="mt-3 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="ticket-firstname"
                    className="block text-sm font-semibold"
                  >
                    Prénom <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="ticket-firstname"
                    name="firstName"
                    type="text"
                    required
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => {
                      setFirstName(e.target.value);
                      setOrderResult(null);
                    }}
                    placeholder="Ex. Nadia"
                    className="mt-1.5 w-full min-h-[48px] rounded-sm border px-3.5 py-2.5 text-base"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="ticket-lastname"
                    className="block text-sm font-semibold"
                  >
                    Nom <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="ticket-lastname"
                    name="lastName"
                    type="text"
                    required
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => {
                      setLastName(e.target.value);
                      setOrderResult(null);
                    }}
                    placeholder="Ex. Agossou"
                    className="mt-1.5 w-full min-h-[48px] rounded-sm border px-3.5 py-2.5 text-base"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="ticket-phone"
                    className="block text-sm font-semibold"
                  >
                    Téléphone Mobile Money <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="ticket-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setOrderResult(null);
                    }}
                    placeholder="+229 01 97 00 00 00"
                    className="mt-1.5 w-full min-h-[48px] rounded-sm border px-3.5 py-2.5 text-base tabular-nums"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>

                <div>
                  <label
                    htmlFor="ticket-email"
                    className="block text-sm font-semibold"
                  >
                    E-mail (facultatif)
                  </label>
                  <input
                    id="ticket-email"
                    name="email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setOrderResult(null);
                    }}
                    placeholder="vous@exemple.bj"
                    className="mt-1.5 w-full min-h-[48px] rounded-sm border px-3.5 py-2.5 text-base"
                    style={{
                      borderColor: "var(--line-light)",
                      backgroundColor: "var(--bg-white)",
                      color: "var(--ink-dark)",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Colonne droite : Récapitulatif + Mobile Money */}
          <aside className="min-w-0">
            <div
              className="rounded-sm border p-5 sm:p-7"
              style={{
                backgroundColor: "var(--bg-white)",
                borderColor: "var(--line-light)",
              }}
            >
              <p
                className="font-editorial text-sm italic font-medium"
                style={{ color: "var(--accent-earth)" }}
              >
                Cosmogonie Noir · Tome 1
              </p>
              <h3 className="mt-0.5 font-display text-xl sm:text-2xl font-bold">
                Votre commande
              </h3>

              <dl
                className="mt-4 space-y-2.5 border-b pb-4 text-sm sm:text-base"
                style={{ borderColor: "var(--line-light)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <dt style={{ color: "var(--ink-dark-muted)" }}>Pass choisi</dt>
                  <dd className="font-bold">{activePass.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt style={{ color: "var(--ink-dark-muted)" }}>Validité</dt>
                  <dd className="font-medium text-right">
                    Défilé (26 fév.) + Fashion Night (27 fév.)
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <dt style={{ color: "var(--ink-dark-muted)" }}>
                    Tarif × Quantité
                  </dt>
                  <dd className="font-semibold tabular-nums">
                    {formatFcfa(activePass.priceFcfa)} × {quantity}
                  </dd>
                </div>
                <div
                  className="flex items-baseline justify-between gap-2 pt-3 border-t"
                  style={{ borderColor: "var(--line-light)" }}
                >
                  <dt className="font-bold">Total à régler</dt>
                  <dd
                    className="text-2xl font-extrabold tabular-nums"
                    style={{ color: "var(--accent-forest)" }}
                  >
                    {formatFcfa(totalFcfa)}
                  </dd>
                </div>
              </dl>

              <div className="mt-4">
                <p className="text-sm font-bold">Réseau Mobile Money (Bénin)</p>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {(
                    ["MTN MoMo", "Moov Money", "Celtiis Cash"] as const
                  ).map((op) => {
                    const active = op === network;
                    return (
                      <button
                        key={op}
                        type="button"
                        onClick={() => setNetwork(op)}
                        aria-pressed={active}
                        className="tap-target rounded-sm border px-2 py-2.5 text-xs sm:text-sm font-semibold"
                        style={{
                          backgroundColor: active
                            ? "var(--ink-dark)"
                            : "var(--bg-ivory)",
                          borderColor: active
                            ? "var(--ink-dark)"
                            : "var(--line-light)",
                          color: active
                            ? "var(--accent-gold-sand)"
                            : "var(--ink-dark)",
                        }}
                      >
                        {op}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div
                className="mt-4 flex items-start gap-2.5 border-l-2 pl-3 py-1 text-xs sm:text-sm"
                style={{
                  borderColor: "var(--accent-earth)",
                  color: "var(--ink-dark-muted)",
                }}
              >
                <Smartphone
                  className="h-4 w-4 shrink-0 mt-0.5"
                  style={{ color: "var(--accent-earth)" }}
                  aria-hidden="true"
                />
                <span>
                  Paiement Mobile Money FedaPay ({network}) bientôt branché. Pour tester le back-end sans débit, générez un billet test ou enregistrez une réservation en attente.
                </span>
              </div>

              {errorMessage && (
                <div
                  role="alert"
                  className="mt-4 flex items-start gap-2 rounded-sm p-3.5 text-sm font-medium"
                  style={{
                    backgroundColor: "var(--state-error)",
                    color: "var(--bg-white)",
                  }}
                >
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="mt-5 space-y-2.5">
                <button
                  type="submit"
                  disabled={submitting !== null}
                  className="btn-primary-light flex w-full min-h-[48px] items-center justify-center gap-2 rounded-sm px-5 py-3.5 text-base"
                >
                  <Ticket className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    {submitting === "sandbox"
                      ? "Génération en base…"
                      : `Tester sans paiement (${formatFcfa(totalFcfa)})`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={submitting !== null}
                  onClick={() => void submitOrder("reserve")}
                  className="btn-secondary-light flex w-full min-h-[44px] items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm"
                >
                  <span>
                    {submitting === "reserve"
                      ? "Enregistrement…"
                      : "Ou enregistrer une réservation en attente de paiement"}
                  </span>
                </button>
              </div>

              {orderResult && (
                <div
                  role="status"
                  className="mt-4 rounded-sm border p-4"
                  style={{
                    backgroundColor: "var(--bg-ivory)",
                    borderColor: "var(--state-valid)",
                  }}
                >
                  <div className="flex items-start gap-2">
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 mt-0.5"
                      style={{ color: "var(--state-valid)" }}
                      aria-hidden="true"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold">
                        {orderResult.status === "CONFIRMED_SANDBOX"
                          ? "Billet test enregistré en base (sans paiement)"
                          : "Réservation enregistrée en attente de paiement"}
                      </p>
                      <p
                        className="mt-1 text-xs sm:text-sm tabular-nums"
                        style={{ color: "var(--ink-dark-muted)" }}
                      >
                        Commande <strong>{orderResult.orderRef}</strong> ·{" "}
                        {formatFcfa(orderResult.totalFcfa)}
                      </p>

                      {orderResult.tickets.length > 0 ? (
                        <div className="mt-3 flex flex-wrap gap-2">
                          {orderResult.tickets.map((t) => (
                            <Link
                              key={t.code}
                              href={`/ticket/${t.code}`}
                              className="btn-primary-light inline-flex items-center justify-center rounded-sm px-4 py-2 text-sm tabular-nums"
                            >
                              Ouvrir billet {t.code}
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p
                          className="mt-2 text-xs"
                          style={{ color: "var(--ink-dark-muted)" }}
                        >
                          Votre référence est bien enregistrée en base. Dès validation par l’équipe ou paiement, vos billets QR seront disponibles via « Retrouver mon ticket ».
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <div
                className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t pt-4"
                style={{ borderColor: "var(--line-light)" }}
              >
                <Link
                  href="/ticket/retrouver"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
                  style={{ color: "var(--ink-dark)" }}
                >
                  <Search className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Retrouver mon ticket</span>
                </Link>

                <Link
                  href="/badge"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
                  style={{ color: "var(--accent-earth)" }}
                >
                  <Share2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Badge « J’y serai »</span>
                </Link>
              </div>
            </div>
          </aside>
        </form>
      </div>
    </section>
  );
}
