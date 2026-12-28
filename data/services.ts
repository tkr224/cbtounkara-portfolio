/**
 * Services, forfaits et conditions, en français et en anglais.
 * Les prix sont en francs guinéens (GNF) dans les deux langues.
 */

import type { Localized } from "./projects";

export type PlanId = "landing" | "portfolio" | "vitrine-simple" | "site-vitrine" | "boutique" | "sur-mesure";

export type Plan = {
  id: PlanId;
  name: Localized;
  /** Montant en GNF. */
  price: number;
  /** « Dès » : prix de départ. */
  from?: boolean;
  featured?: boolean;
  description: Localized;
  features: Localized[];
};

const HOSTING: Localized = { fr: "Hébergement offert pendant 1 an", en: "Hosting included for 1 year" };

export const PLANS: Plan[] = [
  {
    id: "landing",
    name: { fr: "Landing page", en: "Landing page" },
    price: 700_000,
    description: {
      fr: "Une page unique et efficace pour présenter une offre ou un événement.",
      en: "A single, effective page to present an offer or an event.",
    },
    features: [
      { fr: "Une page percutante", en: "One high-impact page" },
      { fr: "Responsive mobile", en: "Mobile responsive" },
      { fr: "Formulaire ou lien WhatsApp", en: "Form or WhatsApp link" },
      HOSTING,
    ],
  },
  {
    id: "portfolio",
    name: { fr: "Portfolio perso", en: "Personal portfolio" },
    price: 900_000,
    description: {
      fr: "Pour un photographe, un artiste ou un freelance : parcours, réalisations, contact.",
      en: "For a photographer, an artist or a freelancer: background, work, contact.",
    },
    features: [
      { fr: "Galerie de réalisations", en: "Work gallery" },
      { fr: "Animation d'intro", en: "Intro animation" },
      { fr: "Section contact directe", en: "Direct contact section" },
      HOSTING,
    ],
  },
  {
    id: "vitrine-simple",
    name: { fr: "Vitrine simple", en: "Simple showcase" },
    price: 1_000_000,
    description: {
      fr: "Quelques sections claires pour une petite structure qui veut plus qu'une page.",
      en: "A few clear sections for a small business that needs more than one page.",
    },
    features: [
      { fr: "Accueil, à propos, services, contact", en: "Home, about, services, contact" },
      { fr: "Google Maps et fiche Business", en: "Google Maps and Business Profile" },
      HOSTING,
    ],
  },
  {
    id: "site-vitrine",
    name: { fr: "Site vitrine", en: "Showcase website" },
    price: 1_500_000,
    featured: true,
    description: {
      fr: "Plusieurs pages pour présenter votre entreprise et donner confiance.",
      en: "Several pages to present your business and build trust.",
    },
    features: [
      { fr: "Jusqu'à 5 pages", en: "Up to 5 pages" },
      { fr: "SEO de base configuré", en: "Basic SEO set up" },
      { fr: "Formulaire de contact intégré", en: "Built-in contact form" },
      HOSTING,
    ],
  },
  {
    id: "boutique",
    name: { fr: "Boutique en ligne", en: "Online store" },
    price: 3_000_000,
    description: {
      fr: "Vente en ligne avec paiement sécurisé et gestion complète des commandes.",
      en: "Online sales with secure payment and full order management.",
    },
    features: [
      { fr: "Catalogue produits illimité", en: "Unlimited product catalogue" },
      { fr: "Paiement en ligne sécurisé", en: "Secure online payment" },
      { fr: "Commandes et stock", en: "Orders and stock" },
      { fr: "Tableau de bord admin", en: "Admin dashboard" },
      HOSTING,
    ],
  },
  {
    id: "sur-mesure",
    name: { fr: "Sur mesure", en: "Custom" },
    price: 8_000_000,
    from: true,
    description: {
      fr: "Plateformes, marketplaces ou applications métier aux besoins spécifiques.",
      en: "Platforms, marketplaces or business applications with specific needs.",
    },
    features: [
      { fr: "Architecture dédiée", en: "Dedicated architecture" },
      { fr: "Plusieurs types de comptes", en: "Multiple account types" },
      { fr: "Intégrations sur mesure", en: "Custom integrations" },
      { fr: "Accompagnement long terme", en: "Long-term support" },
      HOSTING,
    ],
  },
];

/** Maintenance optionnelle, en GNF par mois. */
export const MAINTENANCE_PER_MONTH = 250_000;

/** Les services, reliés aux forfaits existants (aucun nouveau prix). */
export type Service = {
  key: string;
  title: Localized;
  text: Localized;
  /** Forfaits concernés ; "all" = compris dans tous les forfaits. */
  plans: PlanId[] | "all";
};

export const SERVICES: Service[] = [
  {
    key: "websites",
    title: { fr: "Création de sites web", en: "Website design & build" },
    text: {
      fr: "Landing pages, portfolios, sites vitrines et boutiques en ligne, conçus pour votre activité.",
      en: "Landing pages, portfolios, showcase websites and online stores, designed for your business.",
    },
    plans: ["landing", "portfolio", "vitrine-simple", "site-vitrine", "boutique"],
  },
  {
    key: "apps",
    title: { fr: "Développement d'applications", en: "Application development" },
    text: {
      fr: "Applications web, espaces clients et outils métier qui font gagner du temps.",
      en: "Web applications, client portals and business tools that save time.",
    },
    plans: ["sur-mesure"],
  },
  {
    key: "uiux",
    title: { fr: "Conception UI/UX", en: "UI/UX design" },
    text: {
      fr: "Parcours clairs et maquettes validées ensemble avant la première ligne de code.",
      en: "Clear user journeys and mockups approved together before the first line of code.",
    },
    plans: "all",
  },
  {
    key: "products",
    title: { fr: "Création de produits numériques", en: "Digital product creation" },
    text: {
      fr: "De l'idée au produit en ligne : marketplaces, plateformes, applications installables.",
      en: "From idea to live product: marketplaces, platforms, installable apps.",
    },
    plans: ["sur-mesure"],
  },
  {
    key: "interactive",
    title: { fr: "Expériences web interactives", en: "Interactive web experiences" },
    text: {
      fr: "Animations, 3D et interactions qui rendent un site mémorable.",
      en: "Animation, 3D and interactions that make a website memorable.",
    },
    plans: ["portfolio", "sur-mesure"],
  },
  {
    key: "motion",
    title: { fr: "Design et motion", en: "Design & motion" },
    text: {
      fr: "Design d'interface sur mesure, transitions et micro-interactions.",
      en: "Custom interface design, transitions and micro-interactions.",
    },
    plans: "all",
  },
];

/** Les quatre formats de projet du site actuel. */
export const FORMATS: { key: string; title: Localized; text: Localized; plans: PlanId[] }[] = [
  {
    key: "showcase",
    title: { fr: "Sites vitrines", en: "Showcase websites" },
    text: {
      fr: "Votre activité, vos services et vos coordonnées présentés clairement, avec un design professionnel qui inspire confiance dès la première visite.",
      en: "Your business, services and contact details presented clearly, with a professional design that builds trust from the first visit.",
    },
    plans: ["landing", "portfolio", "vitrine-simple", "site-vitrine"],
  },
  {
    key: "shop",
    title: { fr: "Boutiques en ligne", en: "Online stores" },
    text: {
      fr: "Catalogue, panier, paiement sécurisé et gestion des commandes : tout ce qu'il faut pour transformer votre boutique en véritable canal de vente.",
      en: "Catalogue, cart, secure payment and order management: everything you need to turn your store into a real sales channel.",
    },
    plans: ["boutique"],
  },
  {
    key: "app",
    title: { fr: "Applications web", en: "Web applications" },
    text: {
      fr: "Tableaux de bord, outils métier, espaces clients : des applications qui digitalisent vos processus et font gagner du temps à votre équipe.",
      en: "Dashboards, business tools, client portals: applications that digitise your processes and save your team time.",
    },
    plans: ["sur-mesure"],
  },
  {
    key: "platform",
    title: { fr: "Plateformes sur mesure", en: "Custom platforms" },
    text: {
      fr: "Marketplaces, systèmes multi-utilisateurs, plateformes avec plusieurs types de comptes : des architectures solides capables d'accompagner votre croissance.",
      en: "Marketplaces, multi-user systems, platforms with several account types: solid architectures built to support your growth.",
    },
    plans: ["sur-mesure"],
  },
];

export const PROCESS: { title: Localized; text: Localized }[] = [
  {
    title: { fr: "Appel découverte", en: "Discovery call" },
    text: {
      fr: "On parle de votre projet, vos objectifs, votre budget et vos délais. Gratuit et sans engagement.",
      en: "We talk about your project, goals, budget and timeline. Free, no strings attached.",
    },
  },
  {
    title: { fr: "Proposition", en: "Proposal" },
    text: {
      fr: "Une offre claire : périmètre, contenu, délai et tarif. Aucun frais caché.",
      en: "A clear offer: scope, content, timeline and price. No hidden fees.",
    },
  },
  {
    title: { fr: "Design", en: "Design" },
    text: {
      fr: "Vous voyez le rendu avant la moindre ligne de code, et on l'ajuste ensemble.",
      en: "You see the design before a single line of code, and we refine it together.",
    },
  },
  {
    title: { fr: "Développement", en: "Development" },
    text: {
      fr: "On construit le site avec des points d'étape réguliers pour suivre l'avancement.",
      en: "I build the website with regular check-ins so you can follow progress.",
    },
  },
  {
    title: { fr: "Mise en ligne et suivi", en: "Launch and support" },
    text: {
      fr: "Publication, vérifications, prise en main, puis disponibilité pour la suite.",
      en: "Publishing, checks, handover, then I stay available for what comes next.",
    },
  },
];

export const INCLUDED: { title: Localized; text: Localized }[] = [
  {
    title: { fr: "Design moderne et sur mesure", en: "Modern, custom design" },
    text: { fr: "Conçu pour vous, jamais à partir d'un modèle générique.", en: "Designed for you, never from a generic template." },
  },
  {
    title: { fr: "Responsive tous écrans", en: "Responsive on every screen" },
    text: { fr: "Parfait sur mobile, tablette et ordinateur, mobile en priorité.", en: "Works on mobile, tablet and desktop, mobile first." },
  },
  {
    title: { fr: "Rapide et optimisé", en: "Fast and optimised" },
    text: { fr: "Des pages qui se chargent vite, même avec une connexion limitée.", en: "Pages that load fast, even on a slow connection." },
  },
  {
    title: { fr: "SEO de base", en: "Basic SEO" },
    text: { fr: "Titres, balises, structure et vitesse posés dès le départ.", en: "Titles, tags, structure and speed set up from the start." },
  },
  {
    title: { fr: "Sécurisé et fiable", en: "Secure and reliable" },
    text: { fr: "Certificat SSL, bonnes pratiques et code propre.", en: "SSL certificate, best practices and clean code." },
  },
  {
    title: { fr: "Modifications illimitées 7 jours", en: "Unlimited changes for 7 days" },
    text: { fr: "Sept jours après la livraison pour ajuster chaque détail.", en: "Seven days after delivery to fine-tune every detail." },
  },
];

/** Montant en GNF, formaté selon la langue (700 000 / 700,000). */
export function formatGNF(amount: number, locale: "fr" | "en"): string {
  return new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US").format(amount).replace(/ /g, " ");
}
