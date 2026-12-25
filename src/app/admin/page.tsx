"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Download, ShieldCheck, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/SiteHeader";
import { InfoAndFooter } from "@/components/InfoAndFooter";
import {
  DEMO_ORDERS,
  DEMO_TOMBOLA_ENTRIES,
  PROGRAM_ITEMS,
  formatFcfa,
} from "@/data/mock-data";

type AdminTab = "ventes" | "tombola" | "programme" | "agents";

const DEMO_AGENTS = [
  { id: "ag-1", name: "Comité Accueil MM-V", role: "Administrateur", status: "Actif" },
  { id: "ag-2", name: "Contrôle Entrée Porte A", role: "Agent de contrôle", status: "Actif" },
  { id: "ag-3", name: "Contrôle Entrée VIP", role: "Agent de contrôle", status: "Actif" },
];

export default function AdminPage() {
  const [activeTab, setActiveTab] = useState<AdminTab>("ventes");
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const totalRevenue = DEMO_ORDERS.reduce((sum, o) => sum + o.totalFcfa, 0);
  const standardCount = DEMO_ORDERS.filter((o) => o.passType === "standard").reduce(
    (sum, o) => sum + o.quantity,
    0
  );
  const vipCount = DEMO_ORDERS.filter((o) => o.passType === "vip").reduce(
    (sum, o) => sum + o.quantity,
    0
  );
  const tombolaRevenue = DEMO_TOMBOLA_ENTRIES.reduce(
    (sum, entry) => sum + entry.totalFcfa,
    0
  );

  const handleExportCsv = () => {
    const header = "Reference,Participant,Telephone,Pass,Quantite,Total_FCFA,Operateur,Statut,Date";
    const rows = DEMO_ORDERS.map(
      (o) =>
        `${o.ref},"${o.holder}",${o.phone},${o.passType},${o.quantity},${o.totalFcfa},${o.operator},${o.status},"${o.createdAt}"`
    );
    const csv = [header, ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ventes-enset-fashion-days-demo.csv";
    link.click();
    URL.revokeObjectURL(url);
    setExportNotice("Export CSV généré (données de démonstration).");
  };

  return (
    <>
      <SiteHeader />
      <main
        id="main-content"
        data-surface="light"
        className="flex-1 py-10 sm:py-12"
        style={{
          backgroundColor: "var(--bg-ivory)",
          color: "var(--ink-dark)",
        }}
      >
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold underline underline-offset-4"
                style={{ color: "var(--ink-dark)" }}
              >
                <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Retour au site</span>
              </Link>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-bold tracking-tight">
                Administration · ENSET Fashion Days
              </h1>
              <p
                className="mt-1 text-sm"
                style={{ color: "var(--ink-dark-muted)" }}
              >
                Maquette Phase 1 (données locales de démonstration · authentification serveur prévue en Phase 2).
              </p>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="btn-primary-light inline-flex items-center gap-2 rounded-sm px-4 py-2.5 text-sm"
            >
              <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Exporter CSV</span>
            </button>
          </div>

          {exportNotice && (
            <p
              role="status"
              className="mt-4 rounded-sm border px-4 py-2.5 text-sm font-medium"
              style={{
                backgroundColor: "var(--bg-white)",
                borderColor: "var(--state-valid)",
                color: "var(--state-valid)",
              }}
            >
              {exportNotice}
            </p>
          )}

          {/* Bandeau métriques compact sans cartes empilées */}
          <div
            className="mt-7 grid grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x rounded-sm border"
            style={{
              backgroundColor: "var(--bg-white)",
              borderColor: "var(--line-light)",
            }}
          >
            <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
              <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                Recettes billetterie (démo)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: "var(--accent-forest)" }}>
                {formatFcfa(totalRevenue)}
              </p>
            </div>
            <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
              <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                Pass Standard (2 000 F)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {standardCount} billets
              </p>
            </div>
            <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
              <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                Pass VIP (5 000 F)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums">
                {vipCount} billets
              </p>
            </div>
            <div className="p-4 sm:p-5" style={{ borderColor: "var(--line-light)" }}>
              <p className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                Tirage gagnant (démo)
              </p>
              <p className="mt-1 text-2xl font-extrabold tabular-nums" style={{ color: "var(--accent-earth)" }}>
                {formatFcfa(tombolaRevenue)}
              </p>
            </div>
          </div>

          {/* Onglets de gestion */}
          <div
            role="tablist"
            aria-label="Sections d’administration"
            className="mt-7 flex flex-wrap gap-2 border-b pb-3"
            style={{ borderColor: "var(--line-light)" }}
          >
            {(
              [
                { id: "ventes", label: "Ventes & Commandes" },
                { id: "tombola", label: "Tirage gagnant" },
                { id: "programme", label: "Programme & Tarifs" },
                { id: "agents", label: "Rôles & Contrôleurs" },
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
                      <th className="px-4 py-3 font-semibold">Pass</th>
                      <th className="px-4 py-3 font-semibold">Qté</th>
                      <th className="px-4 py-3 font-semibold">Montant</th>
                      <th className="px-4 py-3 font-semibold">Opérateur</th>
                      <th className="px-4 py-3 font-semibold">Statut</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                    {DEMO_ORDERS.map((order) => (
                      <tr key={order.ref} style={{ borderColor: "var(--line-light)" }}>
                        <td className="px-4 py-3 font-semibold tabular-nums">{order.ref}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{order.holder}</div>
                          <div className="text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                            {order.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {order.passType === "vip" ? "VIP" : "Standard"}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{order.quantity}</td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {formatFcfa(order.totalFcfa)}
                        </td>
                        <td className="px-4 py-3">{order.operator}</td>
                        <td className="px-4 py-3">
                          <span
                            className="inline-flex rounded-sm px-2.5 py-0.5 text-xs font-bold"
                            style={{
                              backgroundColor: "var(--state-valid)",
                              color: "var(--bg-white)",
                            }}
                          >
                            {order.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "tombola" && (
              <div className="overflow-x-auto">
                <div
                  className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-6"
                  style={{ borderColor: "var(--line-light)" }}
                >
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 shrink-0" style={{ color: "var(--accent-earth)" }} aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold">
                      Participations Tirage gagnant (Standard 200 F · Premium 500 F)
                    </h2>
                  </div>
                  <Link
                    href="/tombola"
                    className="text-xs font-semibold underline underline-offset-4"
                    style={{ color: "var(--accent-forest)" }}
                  >
                    Ouvrir la page /tombola
                  </Link>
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
                      <th className="px-4 py-3 font-semibold">Opérateur</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                    {DEMO_TOMBOLA_ENTRIES.map((entry) => (
                      <tr key={entry.ticketNumber} style={{ borderColor: "var(--line-light)" }}>
                        <td className="px-4 py-3 font-semibold tabular-nums">{entry.ticketNumber}</td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{entry.participant}</div>
                          <div className="text-xs tabular-nums" style={{ color: "var(--ink-dark-muted)" }}>
                            {entry.phone}
                          </div>
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          {entry.tier === "premium" ? "Premium (500 F · VIP)" : "Standard (200 F)"}
                        </td>
                        <td className="px-4 py-3 tabular-nums">{entry.quantity}</td>
                        <td className="px-4 py-3 font-bold tabular-nums">
                          {formatFcfa(entry.totalFcfa)}
                        </td>
                        <td className="px-4 py-3">{entry.operator}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === "programme" && (
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: "var(--line-light)" }}>
                  <h2 className="font-display text-xl font-bold">
                    Activités configurées (26 &amp; 27 février 2027)
                  </h2>
                  <span className="text-xs font-semibold" style={{ color: "var(--ink-dark-muted)" }}>
                    Édition en direct active en Phase 2
                  </span>
                </div>
                <ul className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                  {PROGRAM_ITEMS.map((item) => (
                    <li key={item.id} className="py-4 flex flex-wrap items-center justify-between gap-3" style={{ borderColor: "var(--line-light)" }}>
                      <div>
                        <p className="text-xs font-semibold tabular-nums" style={{ color: "var(--accent-earth)" }}>
                          {item.dateLabel} · {item.time}
                        </p>
                        <p className="font-semibold">{item.title}</p>
                        <p className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                          {item.venue}
                        </p>
                      </div>
                      <span className="rounded-sm border px-3 py-1 text-xs font-semibold" style={{ borderColor: "var(--line-light)" }}>
                        Jour {item.day}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {activeTab === "agents" && (
              <div className="p-5 sm:p-6">
                <div className="flex items-center justify-between gap-4 pb-4 border-b" style={{ borderColor: "var(--line-light)" }}>
                  <h2 className="font-display text-xl font-bold">
                    Comptes habilités &amp; agents de contrôle
                  </h2>
                  <Link
                    href="/controle"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold underline underline-offset-4"
                    style={{ color: "var(--accent-forest)" }}
                  >
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Ouvrir le scanner /controle
                  </Link>
                </div>
                <ul className="divide-y" style={{ borderColor: "var(--line-light)" }}>
                  {DEMO_AGENTS.map((ag) => (
                    <li key={ag.id} className="py-3.5 flex items-center justify-between gap-2" style={{ borderColor: "var(--line-light)" }}>
                      <div>
                        <p className="font-semibold">{ag.name}</p>
                        <p className="text-xs" style={{ color: "var(--ink-dark-muted)" }}>
                          {ag.role}
                        </p>
                      </div>
                      <span
                        className="rounded-sm px-2.5 py-0.5 text-xs font-bold"
                        style={{
                          backgroundColor: "var(--state-valid)",
                          color: "var(--bg-white)",
                        }}
                      >
                        {ag.status}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </main>
      <InfoAndFooter />
    </>
  );
}
