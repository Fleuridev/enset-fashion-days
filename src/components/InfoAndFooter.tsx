import Link from "next/link";
import { MapPin, MessageCircle, Phone } from "lucide-react";
import { EVENT_INFO } from "@/data/mock-data";

export function InfoAndFooter() {
  return (
    <>
      <section
        id="infos"
        data-surface="light"
        className="border-b py-14 sm:py-20"
        style={{
          backgroundColor: "var(--bg-ivory)",
          color: "var(--ink-dark)",
          borderColor: "var(--line-light)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="max-w-2xl">
            <p
              className="text-sm font-semibold"
              style={{ color: "var(--accent-earth)" }}
            >
              Informations pratiques
            </p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.08] font-bold tracking-tight">
              Lieux, accès &amp; contacts officiels
            </h2>
          </div>

          <div
            className="mt-9 grid grid-cols-1 gap-8 border-t pt-8 md:grid-cols-3"
            style={{ borderColor: "var(--line-light)" }}
          >
            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <MapPin
                  className="h-5 w-5 shrink-0"
                  style={{ color: "var(--accent-earth)" }}
                  aria-hidden="true"
                />
                <h3>Exposition (26 février)</h3>
              </div>
              <p className="mt-2 font-semibold">{EVENT_INFO.venues.expo}</p>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Exposition textile diurne et dialogue avec la filière MM-V.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <MapPin
                  className="h-5 w-5 shrink-0"
                  style={{ color: "var(--accent-earth)" }}
                  aria-hidden="true"
                />
                <h3>Défilé &amp; Fashion Night</h3>
              </div>
              <p className="mt-2 font-semibold">{EVENT_INFO.venues.show}</p>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Soirées des 26 et 27 février. Tenue traditionnelle souhaitée le 27 février.
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 font-display text-lg font-bold">
                <Phone
                  className="h-5 w-5 shrink-0"
                  style={{ color: "var(--accent-forest)" }}
                  aria-hidden="true"
                />
                <h3>Infoline &amp; Assistance</h3>
              </div>
              <p className="mt-2">
                <a
                  href={EVENT_INFO.phoneHref}
                  className="text-lg font-bold tabular-nums underline underline-offset-4"
                  style={{ color: "var(--ink-dark)" }}
                >
                  {EVENT_INFO.phoneDisplay}
                </a>
              </p>
              <div className="mt-4">
                <a
                  href={EVENT_INFO.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary-light inline-flex items-center justify-center gap-2 rounded-sm px-4 py-2.5 text-sm"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Contacter sur WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer
        data-surface="dark"
        className="mt-auto py-12"
        style={{
          backgroundColor: "var(--bg-obsidian)",
          color: "var(--ink-light)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            <div>
              <p className="font-display text-2xl font-bold tracking-tight">
                {EVENT_INFO.title} · {EVENT_INFO.edition}
              </p>
              <p
                className="mt-2 font-editorial text-lg italic"
                style={{ color: "var(--accent-gold-sand)" }}
              >
                {EVENT_INFO.theme} — {EVENT_INFO.slogan}
              </p>
              <p
                className="mt-2 text-sm"
                style={{ color: "var(--ink-light-muted)" }}
              >
                {EVENT_INFO.organizer} · {EVENT_INFO.datesLong}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-bold">Billetterie &amp; Services</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/#billetterie"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Acheter un ticket
                  </Link>
                </li>
                <li>
                  <Link
                    href="/tombola"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Tirage gagnant (200 F / 500 F)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ticket/demo"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Aperçu billet QR (démo)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/ticket/retrouver"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Retrouver mon ticket
                  </Link>
                </li>
                <li>
                  <Link
                    href="/badge"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Créer mon badge « J’y serai »
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className="text-sm font-bold">Équipe &amp; Contrôle</h2>
              <ul className="mt-3 space-y-2 text-sm">
                <li>
                  <Link
                    href="/controle"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Interface agent de contrôle (/controle)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/admin"
                    className="inline-block py-1 underline-offset-4 hover:underline"
                    style={{ color: "var(--ink-light-muted)" }}
                  >
                    Espace administrateur (/admin)
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div
            className="mt-10 flex flex-col gap-2 border-t pt-6 text-xs sm:flex-row sm:items-center sm:justify-between"
            style={{
              borderColor: "var(--line-dark)",
              color: "var(--ink-light-muted)",
            }}
          >
            <p>
              © 2027 ENSET Fashion Days · Filière MM-V, ENSET Lokossa. Prototype Phase 1 (données de démonstration).
            </p>
            <p>
              Billet nominatif valable pour le Défilé (26 fév.) et la Fashion Night (27 fév. 2027).
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
