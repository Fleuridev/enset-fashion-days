export type PassCategory = "standard" | "vip";
export type TombolaTier = "standard" | "premium";

export type EditorialVisualType =
  | "photo-color"
  | "photo-bw"
  | "runway"
  | "atelier"
  | "gala";

export interface PassOption {
  id: PassCategory;
  name: string;
  subtitle: string;
  priceFcfa: number;
  validityNote: string;
  quotaLabel: string;
}

export interface TombolaOption {
  id: TombolaTier;
  name: string;
  subtitle: string;
  priceFcfa: number;
  prizeLabel: string;
  prizeValueFcfa: number;
  description: string;
}

export interface ProgramItem {
  id: string;
  day: 1 | 2;
  dateLabel: string;
  dayTitle: string;
  time: string;
  title: string;
  venue: string;
  addressNote: string;
  description: string;
  dressCode?: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  category: "Créations" | "Préparatifs" | "Coulisses";
  caption: string;
  visualType: EditorialVisualType;
  imageFocus?: string;
}

export interface DemoTicketRecord {
  code: string;
  holderFirstName: string;
  holderLastName: string;
  phone: string;
  email?: string;
  passType: PassCategory;
  amountFcfa: number;
  orderRef: string;
  purchasedAt: string;
  day1UsedAt: string | null;
  day2UsedAt: string | null;
  isValid: boolean;
}

export interface DemoOrderItem {
  ref: string;
  holder: string;
  phone: string;
  passType: PassCategory;
  quantity: number;
  totalFcfa: number;
  operator: "MTN MoMo" | "Moov Money" | "Celtiis Cash";
  status: "Confirmé" | "En attente";
  createdAt: string;
}

export interface DemoTombolaEntry {
  ticketNumber: string;
  participant: string;
  phone: string;
  tier: TombolaTier;
  quantity: number;
  totalFcfa: number;
  operator: "MTN MoMo" | "Moov Money" | "Celtiis Cash";
  createdAt: string;
}

export const EVENT_INFO = {
  title: "ENSET FASHION DAYS",
  edition: "TOME 1",
  theme: "COSMOGONIE NOIR",
  slogan: "«\u00A0L’Afrique n’est pas un costume\u00A0»",
  organizer: "Filière MM-V · ENSET Lokossa",
  datesShort: "26 & 27 février 2027 · Lokossa",
  datesLong: "26 et 27 février 2027",
  phoneDisplay: "+229 01 52 51 54 56",
  phoneHref: "tel:+2290152515456",
  whatsappHref:
    "https://wa.me/2290152515456?text=Bonjour%2C%20je%20souhaite%20des%20informations%20sur%20ENSET%20Fashion%20Days%20Tome%201.",
  targetIsoDate: "2027-02-26T10:00:00+01:00",
  venues: {
    expo: "ENSET Lokossa (Mono, Bénin)",
    show: "Maison des Jeunes d’Agnivedji (Lokossa)",
  },
} as const;

export const PASS_OPTIONS: PassOption[] = [
  {
    id: "standard",
    name: "Pass Standard",
    subtitle: "Invitation Générale",
    priceFcfa: 2000,
    validityNote: "Valable pour le Défilé (26 fév.) et la Fashion Night (27 fév.)",
    quotaLabel: "Accès 2 jours",
  },
  {
    id: "vip",
    name: "Pass VIP",
    subtitle: "Carré Prestige",
    priceFcfa: 5000,
    validityNote: "Valable pour le Défilé (26 fév.) et la Fashion Night (27 fév.)",
    quotaLabel: "Accès 2 jours",
  },
];

export const TOMBOLA_OPTIONS: TombolaOption[] = [
  {
    id: "standard",
    name: "Ticket Tombola Standard",
    subtitle: "Tirage Pass Standard",
    priceFcfa: 200,
    prizeLabel: "À gagner : Pass Standard (2 000 FCFA)",
    prizeValueFcfa: 2000,
    description:
      "Chaque ticket vous inscrit au tirage au sort pour remporter un Pass Standard valable pour le Défilé et la Fashion Night.",
  },
  {
    id: "premium",
    name: "Ticket Tombola Premium",
    subtitle: "Tirage Pass VIP",
    priceFcfa: 500,
    prizeLabel: "À gagner : Pass VIP (5 000 FCFA)",
    prizeValueFcfa: 5000,
    description:
      "Chaque ticket vous inscrit au tirage au sort pour remporter un Pass VIP valable pour les deux soirées du Tome 1.",
  },
];

export const PROGRAM_ITEMS: ProgramItem[] = [
  {
    id: "prog-expo",
    day: 1,
    dateLabel: "Vendredi 26 février 2027",
    dayTitle: "Acte I · Exposition & Défilé",
    time: "10h00 (à confirmer)",
    title: "Exposition de créations textiles",
    venue: "ENSET Lokossa",
    addressNote: "Campus de l’ENSET, Lokossa",
    description:
      "Immersion dans les pièces textiles, croquis, installations scénographiques et échanges directs avec les jeunes créateurs MM-V.",
  },
  {
    id: "prog-defile",
    day: 1,
    dateLabel: "Vendredi 26 février 2027",
    dayTitle: "Acte I · Exposition & Défilé",
    time: "19h00 (à confirmer)",
    title: "Grand Défilé — Cosmogonie Noir",
    venue: "Maison des Jeunes d’Agnivedji",
    addressNote: "Quartier Agnivedji, Lokossa",
    description:
      "Le podium du Tome 1 : coupes architecturales, tissages bruts et silhouettes contemporaines sous les projecteurs.",
  },
  {
    id: "prog-night",
    day: 2,
    dateLabel: "Samedi 27 février 2027",
    dayTitle: "Acte II · Fashion Night",
    time: "19h00 (à confirmer)",
    title: "Fashion Night & Gala de Clôture",
    venue: "Maison des Jeunes d’Agnivedji",
    addressNote: "Quartier Agnivedji, Lokossa",
    description:
      "Soirée de gala, musique, tapis d’honneur et célébration des tenues patrimoniales réinventées.",
    dressCode: "Tenue traditionnelle",
  },
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Silhouette phare — Podium Cosmogonie Noir",
    category: "Créations",
    caption:
      "Tissage grège structuré rehaussé de bandes marron terre et vert profond sur podium nocturne.",
    visualType: "runway",
    imageFocus: "50% 15%",
  },
  {
    id: "gal-2",
    title: "La Fashion Night en tenue traditionnelle",
    category: "Coulisses",
    caption:
      "Ambiance gala et tapis d’honneur entre ivoire brodé, obsidienne et vert émeraude.",
    visualType: "gala",
    imageFocus: "50% 22%",
  },
  {
    id: "gal-3",
    title: "Geste d’atelier & drapage manuel",
    category: "Préparatifs",
    caption:
      "Épinglage et mise en forme des étoffes écrues et brun profond sur mannequin de coupe.",
    visualType: "atelier",
    imageFocus: "50% 35%",
  },
  {
    id: "gal-4",
    title: "Icône Tome 1 — Le tambour et le tissé",
    category: "Créations",
    caption:
      "Tunique en coton rayé sur trame géométrique : la signature visuelle de cette première édition.",
    visualType: "photo-color",
    imageFocus: "50% 20%",
  },
  {
    id: "gal-5",
    title: "Étude monochrome — Ombres & reliefs",
    category: "Créations",
    caption:
      "Tirage noir et blanc révélant le grain du coton tissé et les détails de l’accessoire.",
    visualType: "photo-bw",
    imageFocus: "50% 22%",
  },
  {
    id: "gal-6",
    title: "Finitions avant l’entrée en scène",
    category: "Coulisses",
    caption:
      "Derniers réglages de tombé et harmonisation des teintes à l’atelier de l’ENSET Lokossa.",
    visualType: "atelier",
    imageFocus: "40% 55%",
  },
];

export const DEMO_TICKETS: Record<string, DemoTicketRecord> = {
  demo: {
    code: "EFD-2027-0148",
    holderFirstName: "Nadia",
    holderLastName: "Agossou",
    phone: "+229 01 97 44 12 30",
    email: "nadia.agossou@exemple.bj",
    passType: "vip",
    amountFcfa: 5000,
    orderRef: "CMD-MMV-2027-0148",
    purchasedAt: "18 janv. 2027 · 14:22",
    day1UsedAt: null,
    day2UsedAt: null,
    isValid: true,
  },
  "EFD-2027-0148": {
    code: "EFD-2027-0148",
    holderFirstName: "Nadia",
    holderLastName: "Agossou",
    phone: "+229 01 97 44 12 30",
    email: "nadia.agossou@exemple.bj",
    passType: "vip",
    amountFcfa: 5000,
    orderRef: "CMD-MMV-2027-0148",
    purchasedAt: "18 janv. 2027 · 14:22",
    day1UsedAt: null,
    day2UsedAt: null,
    isValid: true,
  },
  "EFD-2027-0092": {
    code: "EFD-2027-0092",
    holderFirstName: "Kévin",
    holderLastName: "Sossou",
    phone: "+229 01 66 28 90 14",
    passType: "standard",
    amountFcfa: 2000,
    orderRef: "CMD-MMV-2027-0092",
    purchasedAt: "16 janv. 2027 · 10:05",
    day1UsedAt: "26 fév. 2027 · 19:14",
    day2UsedAt: null,
    isValid: true,
  },
  "EFD-2027-0031": {
    code: "EFD-2027-0031",
    holderFirstName: "Clarisse",
    holderLastName: "Zinsou",
    phone: "+229 01 52 10 88 04",
    passType: "standard",
    amountFcfa: 2000,
    orderRef: "CMD-MMV-2027-0031",
    purchasedAt: "12 janv. 2027 · 18:40",
    day1UsedAt: "26 fév. 2027 · 19:02",
    day2UsedAt: "27 fév. 2027 · 19:28",
    isValid: true,
  },
};

export const DEMO_ORDERS: DemoOrderItem[] = [
  {
    ref: "CMD-MMV-2027-0148",
    holder: "Nadia Agossou",
    phone: "+229 01 97 44 12 30",
    passType: "vip",
    quantity: 1,
    totalFcfa: 5000,
    operator: "MTN MoMo",
    status: "Confirmé",
    createdAt: "18 janv. 2027 · 14:22",
  },
  {
    ref: "CMD-MMV-2027-0147",
    holder: "Brice Houngbédji",
    phone: "+229 01 95 11 42 09",
    passType: "standard",
    quantity: 2,
    totalFcfa: 4000,
    operator: "Celtiis Cash",
    status: "Confirmé",
    createdAt: "18 janv. 2027 · 11:08",
  },
  {
    ref: "CMD-MMV-2027-0146",
    holder: "Mireille Dossou",
    phone: "+229 01 64 33 78 21",
    passType: "vip",
    quantity: 2,
    totalFcfa: 10000,
    operator: "Moov Money",
    status: "Confirmé",
    createdAt: "17 janv. 2027 · 19:45",
  },
  {
    ref: "CMD-MMV-2027-0092",
    holder: "Kévin Sossou",
    phone: "+229 01 66 28 90 14",
    passType: "standard",
    quantity: 1,
    totalFcfa: 2000,
    operator: "MTN MoMo",
    status: "Confirmé",
    createdAt: "16 janv. 2027 · 10:05",
  },
];

export const DEMO_TOMBOLA_ENTRIES: DemoTombolaEntry[] = [
  {
    ticketNumber: "TMB-2027-0412",
    participant: "Géraldine Adjovi",
    phone: "+229 01 96 20 11 45",
    tier: "premium",
    quantity: 2,
    totalFcfa: 1000,
    operator: "MTN MoMo",
    createdAt: "19 janv. 2027 · 16:04",
  },
  {
    ticketNumber: "TMB-2027-0411",
    participant: "Romaric Kossi",
    phone: "+229 01 51 88 30 12",
    tier: "standard",
    quantity: 3,
    totalFcfa: 600,
    operator: "Celtiis Cash",
    createdAt: "19 janv. 2027 · 12:19",
  },
  {
    ticketNumber: "TMB-2027-0410",
    participant: "Esther Lokossou",
    phone: "+229 01 61 74 09 82",
    tier: "premium",
    quantity: 1,
    totalFcfa: 500,
    operator: "Moov Money",
    createdAt: "18 janv. 2027 · 20:51",
  },
];

export function formatFcfa(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} FCFA`;
}
