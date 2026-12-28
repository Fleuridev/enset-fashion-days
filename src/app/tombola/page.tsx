"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Crown,
  Minus,
  Plus,
  Smartphone,
  Sparkles,
  Ticket,
} from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import {
  EVENT_INFO,
  TOMBOLA_OPTIONS,
  formatFcfa,
  type TombolaTier,
} from "@/data/mock-data";

type MobileMoneyNetwork = "MTN MoMo" | "Moov Money" | "Celtiis Cash";

function TombolaContent() {
  const searchParams = useSearchParams();
  const initialParam = searchParams.get("formule");
  const initialTier: TombolaTier =
    initialParam === "premium" ? "premium" : "standard";

  const [selectedTier, setSelectedTier] = useState<TombolaTier>(initialTier);
  const [quantity, setQuantity] = useState<number>(1);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [network, setNetwork] = useState<MobileMoneyNetwork>("MTN MoMo");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [entryCode, setEntryCode] = useState<string | null>(null);

  const activeTier =
    TOMBOLA_OPTIONS.find((opt) => opt.id === selectedTier) ??
    TOMBOLA_OPTIONS[0];
  const totalFcfa = activeTier.priceFcfa * quantity;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanFirst = firstName.trim();
    const cleanLast = lastName.trim();
    const cleanPhone = phone.trim();

    if (!cleanFirst || !cleanLast) {
      setErrorMessage("Veuillez renseigner votre prénom et votre nom.");
      return;
    }

    if (cleanPhone.replace(/\D/g, "").length < 8) {
      setErrorMessage(
        "Veuillez saisir un numéro Mobile Money valide (au moins 8 chiffres)."
      );
      return;
    }

    setErrorMessage(null);
    setSubmitting(true);
    try {
      const response = await fetch("/api/tirage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: cleanFirst,
          lastName: cleanLast,
          phone: cleanPhone,
          email: email.trim(),
          tier: selectedTier,
          quantity,
          operator: network,
          mode: "sandbox",
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        entry?: { ticketNumber: string };
      };
      if (!response.ok || !data.entry) {
        setErrorMessage(data.error || "Erreur lors de l’inscription au tirage.");
        return;
      }
      setEntryCode(data.entry.ticketNumber);
    } catch {
      setErrorMessage("Impossible de joindre le serveur back-end.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <section
        data-surface="dark"
        className="gala-stage border-b py-12 sm:py-16"
        style={{
          color: "var(--ink-light)",
          borderColor: "var(--line-dark)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium underline underline-offset-4"
            style={{ color: "var(--ink-light-muted)" }}
          >
            <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Retour à l’accueil</span>
          </Link>

          <div className="mt-4 max-w-3xl">
            <p
              className="inline-flex items-center gap-2 text-sm font-semibold"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{EVENT_INFO.organizer} · Tirage gagnant officiel</span>
            </p>
            <h1 className="mt-2 font-display text-3xl sm:text-5xl lg:text-[3.5rem] leading-[1.02] font-extrabold tracking-tight">
              Tirage gagnant Cosmogonie Noir
            </h1>
            <p
              className="mt-3 font-editorial text-xl sm:text-2xl italic"
              style={{ color: "var(--accent-gold-sand)" }}
            >
              Tentez de remporter un Pass Standard (2 000 FCFA) ou un Pass VIP (5 000 FCFA) valable pour les deux journées.
            </p>
          </div>
        </div>
      </section>

      <section
        data-surface="light"
        className="border-b py-12 sm:py-16"
        style={{
          backgroundColor: "var(--bg-greige)",
          color: "var(--ink-dark)",
          borderColor: "var(--line-light)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <form
            method="post"
            onSubmit={handleSubmit}
            noValidate
            className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.95fr)]"
          >
            {/* Colonne gauche : choix Standard 200 F / Premium 500 F */}
            <div className="space-y-8 min-w-0">
              <fieldset>
                <legend className="text-base font-bold">
                  1. Choisissez votre ticket de tirage gagnant
                </legend>

                <div className="mt-3.5 grid grid-cols-2 gap-3 sm:gap-4">
                  {TOMBOLA_OPTIONS.map((option) => {
                    const chosen = option.id === selectedTier;
                    const isPremium = option.id === "premium";

                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => {
                          setSelectedTier(option.id);
                          setEntryCode(null);
                        }}
                        aria-pressed={chosen}
                        data-surface={isPremium ? "dark" : "light"}
                        className="card-interactive relative flex min-w-0 flex-col justify-between rounded-sm border p-3.5 sm:p-6 text-left"
                        style={{
                          backgroundColor: isPremium
                            ? "var(--bg-obsidian)"
                            : "var(--bg-white)",
                          color: isPremium
                            ? "var(--ink-light)"
                            : "var(--ink-dark)",
                          borderColor: chosen
                            ? isPremium
                              ? "var(--accent-gold-sand)"
                              : "var(--accent-forest)"
                            : isPremium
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
                                  color: isPremium
                                    ? "var(--accent-gold-sand)"
                                    : "var(--accent-earth)",
                                }}
                              >
                                {option.subtitle}
                              </p>
                              <span className="mt-0.5 block font-display text-sm sm:text-xl font-bold leading-tight">
                                {option.name}
                              </span>
                            </div>

                            {chosen ? (
                              <span
                                className="inline-flex items-center gap-1 rounded-sm px-1.5 sm:px-2.5 py-0.5 sm:py-1 text-[11px] sm:text-xs font-bold shrink-0"
                                style={{
                                  backgroundColor: isPremium
                                    ? "var(--accent-gold-sand)"
                                    : "var(--accent-forest)",
                                  color: isPremium
                                    ? "var(--ink-dark)"
                                    : "var(--bg-white)",
                                }}
                              >
                                <Check
                                  className="h-3 w-3 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="hidden sm:inline">Choisi</span>
                              </span>
                            ) : isPremium ? (
                              <Crown
                                className="h-4 w-4 sm:h-5 sm:w-5 shrink-0"
                                style={{ color: "var(--accent-gold-sand)" }}
                                aria-hidden="true"
                              />
                            ) : null}
                          </div>

                          <p
                            className="mt-3 sm:mt-4 text-lg sm:text-2xl xl:text-[1.65rem] font-extrabold tabular-nums whitespace-nowrap"
                            style={{
                              color: isPremium
                                ? "var(--accent-gold-sand)"
                                : "var(--ink-dark)",
                            }}
                          >
                            {formatFcfa(option.priceFcfa)}
                          </p>
                        </div>

                        <p
                          className="mt-3 sm:mt-4 border-t pt-2.5 sm:pt-3.5 text-[11px] sm:text-sm font-semibold leading-snug"
                          style={{
                            borderColor: isPremium
                              ? "var(--line-dark)"
                              : "var(--line-light)",
                            color: isPremium
                              ? "var(--ink-light-muted)"
                              : "var(--ink-dark-muted)",
                          }}
                        >
                          {option.prizeLabel}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </fieldset>

              {/* Nombre de tickets tombola */}
              <div
                className="flex flex-wrap items-center justify-between gap-4 border-y py-5"
                style={{ borderColor: "var(--line-light)" }}
              >
                <div>
                  <p className="text-base font-bold">
                    2. Nombre de participations
                  </p>
                  <p
                    className="text-sm"
                    style={{ color: "var(--ink-dark-muted)" }}
                  >
                    Chaque participation génère un numéro de tirage distinct.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setQuantity((q) => Math.max(1, q - 1));
                      setEntryCode(null);
                    }}
                    disabled={quantity <= 1}
                    aria-label="Diminuer le nombre de participations"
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
                    className="min-w-[2.75rem] text-center text-2xl font-extrabold tabular-nums"
                  >
                    {quantity}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setQuantity((q) => Math.min(20, q + 1));
                      setEntryCode(null);
                    }}
                    disabled={quantity >= 20}
                    aria-label="Augmenter le nombre de participations"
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
                <h2 className="text-base font-bold">
                  3. Vos coordonnées pour vous contacter en cas de gain
                </h2>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="tombola-firstname"
                      className="block text-sm font-semibold"
                    >
                      Prénom <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="tombola-firstname"
                      name="firstName"
                      type="text"
                      required
                      autoComplete="given-name"
                      value={firstName}
                      onChange={(e) => {
                        setFirstName(e.target.value);
                        setEntryCode(null);
                      }}
                      placeholder="Ex. Géraldine"
                      className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3.5 py-2.5 text-base"
                      style={{
                        borderColor: "var(--line-light)",
                        backgroundColor: "var(--bg-white)",
                        color: "var(--ink-dark)",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tombola-lastname"
                      className="block text-sm font-semibold"
                    >
                      Nom <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="tombola-lastname"
                      name="lastName"
                      type="text"
                      required
                      autoComplete="family-name"
                      value={lastName}
                      onChange={(e) => {
                        setLastName(e.target.value);
                        setEntryCode(null);
                      }}
                      placeholder="Ex. Adjovi"
                      className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3.5 py-2.5 text-base"
                      style={{
                        borderColor: "var(--line-light)",
                        backgroundColor: "var(--bg-white)",
                        color: "var(--ink-dark)",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tombola-phone"
                      className="block text-sm font-semibold"
                    >
                      Téléphone Mobile Money / WhatsApp{" "}
                      <span aria-hidden="true">*</span>
                    </label>
                    <input
                      id="tombola-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      required
                      autoComplete="tel"
                      value={phone}
                      onChange={(e) => {
                        setPhone(e.target.value);
                        setEntryCode(null);
                      }}
                      placeholder="+229 01 97 00 00 00"
                      className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3.5 py-2.5 text-base tabular-nums"
                      style={{
                        borderColor: "var(--line-light)",
                        backgroundColor: "var(--bg-white)",
                        color: "var(--ink-dark)",
                      }}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="tombola-email"
                      className="block text-sm font-semibold"
                    >
                      E-mail (facultatif)
                    </label>
                    <input
                      id="tombola-email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setEntryCode(null);
                      }}
                      placeholder="vous@exemple.bj"
                      className="mt-1.5 w-full min-h-[44px] rounded-sm border px-3.5 py-2.5 text-base"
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

            {/* Colonne droite : Récapitulatif + paiement */}
            <aside className="min-w-0">
              <div
                className="rounded-sm border p-6 sm:p-7"
                style={{
                  backgroundColor: "var(--bg-white)",
                  borderColor: "var(--line-light)",
                }}
              >
                <p
                  className="font-editorial text-sm italic font-medium"
                  style={{ color: "var(--accent-earth)" }}
                >
                  Tirage au sort · Tome 1
                </p>
                <h2 className="mt-0.5 font-display text-2xl font-bold">
                  Votre participation
                </h2>

                <dl
                  className="mt-5 space-y-3 border-b pb-5 text-sm sm:text-base"
                  style={{ borderColor: "var(--line-light)" }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <dt style={{ color: "var(--ink-dark-muted)" }}>Formule</dt>
                    <dd className="font-bold">{activeTier.name}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt style={{ color: "var(--ink-dark-muted)" }}>
                      Lot mis en jeu
                    </dt>
                    <dd className="font-semibold text-right">
                      {activeTier.id === "premium"
                        ? "Pass VIP (5 000 F)"
                        : "Pass Standard (2 000 F)"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt style={{ color: "var(--ink-dark-muted)" }}>
                      Tarif × Participations
                    </dt>
                    <dd className="font-semibold tabular-nums">
                      {formatFcfa(activeTier.priceFcfa)} × {quantity}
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

                <div className="mt-5">
                  <p className="text-sm font-bold">
                    Réseau Mobile Money (Bénin)
                  </p>
                  <div className="mt-2.5 grid grid-cols-3 gap-2">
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
                          className="tap-target rounded-sm border px-2 py-2 text-xs sm:text-sm font-semibold"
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
                    Paiement sécurisé FedaPay ({network}). En production, votre numéro de tirage est généré après confirmation serveur.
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
                    <AlertCircle
                      className="h-4 w-4 shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{errorMessage}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary-light mt-5 flex w-full items-center justify-center gap-2 rounded-sm px-5 py-3.5 text-base"
                >
                  <Ticket className="h-5 w-5 shrink-0" aria-hidden="true" />
                  <span>
                    {submitting
                      ? "Enregistrement…"
                      : `Enregistrer sans paiement (${formatFcfa(totalFcfa)})`}
                  </span>
                </button>

                {entryCode && (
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
                      <div>
                        <p className="text-sm font-bold">
                          Participation simulée enregistrée
                        </p>
                        <p
                          className="mt-1 text-xs sm:text-sm"
                          style={{ color: "var(--ink-dark-muted)" }}
                        >
                          Numéro de tirage démo ({activeTier.name}) :{" "}
                          <strong
                            className="tabular-nums"
                            style={{ color: "var(--ink-dark)" }}
                          >
                            {entryCode}
                          </strong>
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  className="mt-6 border-t pt-4 text-xs sm:text-sm space-y-1.5"
                  style={{
                    borderColor: "var(--line-light)",
                    color: "var(--ink-dark-muted)",
                  }}
                >
                  <p className="font-bold" style={{ color: "var(--ink-dark)" }}>
                    Fonctionnement du tirage
                  </p>
                  <p>
                    1. Le tirage au sort est effectué par l’équipe organisatrice MM-V avant l’ouverture du Tome 1.
                  </p>
                  <p>
                    2. Les gagnants reçoivent directement leur Pass Standard ou Pass VIP officiel par téléphone / WhatsApp.
                  </p>
                </div>
              </div>
            </aside>
          </form>
        </div>
      </section>
    </>
  );
}

export default function TombolaPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-[1240px] px-4 py-16 text-sm">
              Chargement du tirage gagnant…
            </div>
          }
        >
          <TombolaContent />
        </Suspense>
      </main>
      <InfoAndFooter />
    </>
  );
}
