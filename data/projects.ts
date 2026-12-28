/**
 * Tous les projets du site, dans l'ordre d'affichage.
 *
 * Pour ajouter un projet : copiez un objet, changez le `slug` (il devient
 * l'adresse /realisations/<slug>) et remplissez les champs.
 *
 * Règle : rien d'inventé. Une information pas encore confirmée vaut
 * TO_CONFIRM (« À CONFIRMER ») : le site ne l'affiche pas tant qu'elle n'est
 * pas remplacée par la vraie valeur.
 */

export const TO_CONFIRM = "À CONFIRMER" as const;
type ToConfirm = typeof TO_CONFIRM;

/** Texte en français et en anglais. */
export type Localized = { fr: string; en: string };

/** `project` : projet du studio. `client` : site fait pour un client. `demo` : démonstration. */
export type ProjectKind = "project" | "client" | "demo";

/** `src` : 1280 px ; `small` : version légère pour téléphone et petits cadres. */
export type Film = { src: string; small: string };

export type Project = {
  slug: string;
  name: string;
  /** `null` : pas encore ouvert au public, la fiche affiche « Bientôt ouvert ». */
  url: string | null;
  /** Projet du studio, site client, ou démo (pas un client réel). */
  kind: ProjectKind;
  /** Domaine d'activité. */
  domain: Localized;
  /** Une phrase, pour les cartes. */
  summary: Localized;
  /** Présentation plus complète, pour la page de détail. */
  description: Localized | ToConfirm;
  role: Localized | ToConfirm;
  features: Localized[] | ToConfirm;
  stack: string[] | ToConfirm;
  /** Phrase d'accroche du projet, si elle existe. */
  slogan?: Localized;
  /** Capture principale dans /public. `null` : emplacement neutre en attendant. */
  cover: string | null;
  /** Films de navigation (muets, en boucle). Le premier plan est l'image de `cover`. */
  film?: Film;
  /** Version mobile (4:5) pour les cadres verticaux, si elle existe. */
  portrait?: Partial<Film> & { cover: string };
  /** Captures supplémentaires de la page de détail. `null` : emplacement neutre. */
  gallery: (string | null)[];
};

const ROLE_DESIGN_DEV: Localized = {
  fr: "Conception, design et développement",
  en: "Concept, design and development",
};

const media = (slug: string, portrait = false) => {
  const base = `/projects/2026/${slug}`;
  return {
    cover: `${base}.webp`,
    film: { src: `${base}.mp4`, small: `${base}-sm.mp4` },
    ...(portrait && { portrait: { cover: `${base}-mobile.webp`, src: `${base}-mobile.mp4`, small: `${base}-mobile.mp4` } }),
    gallery: [`${base}-1.webp`, `${base}-2.webp`],
  };
};

export const PROJECTS: Project[] = [
  {
    slug: "trouvetout224",
    name: "TrouveTout224",
    url: "https://trouvetout224.site",
    kind: "project",
    domain: { fr: "Marketplace de petites annonces", en: "Classified ads marketplace" },
    summary: {
      fr: "Marketplace de petites annonces : une boutique par vendeur et un contact direct sur WhatsApp.",
      en: "A classified ads marketplace: a shop for every seller and direct contact on WhatsApp.",
    },
    description: {
      fr: "TrouveTout224 réunit acheteurs et vendeurs autour de petites annonces. Chaque vendeur a sa propre boutique, et l'acheteur le contacte directement sur WhatsApp.",
      en: "TrouveTout224 brings buyers and sellers together around classified ads. Every seller gets their own shop, and buyers reach them directly on WhatsApp.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Annonces et boutiques personnalisées", en: "Listings and custom shops" },
      { fr: "Messagerie", en: "Messaging" },
      { fr: "Validation des annonces par un admin", en: "Admin approval of listings" },
      { fr: "Recherche, filtres et catégories (emploi, immobilier, véhicules, services, événements…)", en: "Search, filters and categories (jobs, real estate, vehicles, services, events…)" },
      { fr: "Statistiques vendeurs, badges vérifiés et avis", en: "Seller stats, verified badges and reviews" },
      { fr: "Mode sombre et thèmes", en: "Dark mode and themes" },
      { fr: "Application installable (PWA)", en: "Installable app (PWA)" },
      { fr: "Connexion avec Google", en: "Sign in with Google" },
    ],
    stack: ["Next.js 14", "TypeScript", "Tailwind CSS", "Node.js", "Express", "Prisma", "PostgreSQL", "Cloudinary", "Netlify", "Railway"],
    ...media("trouvetout224"),
  },
  {
    slug: "passpay",
    name: "PassPay",
    url: "https://passpay.click",
    kind: "project",
    domain: { fr: "Paiement de services numériques", en: "Digital services payments" },
    summary: {
      fr: "Payer ses abonnements et achats numériques : catalogue, commande sur WhatsApp et paiement mobile money.",
      en: "Pay for subscriptions and digital purchases: catalogue, WhatsApp ordering and mobile money payment.",
    },
    description: {
      fr: "PassPay aide à payer ses abonnements et achats numériques. Le client parcourt le catalogue, remplit son panier, l'envoie en commande sur WhatsApp et paie par mobile money.",
      en: "PassPay helps people pay for subscriptions and digital purchases. Customers browse the catalogue, fill their cart, send it as an order on WhatsApp and pay with mobile money.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Catalogue avec filtres", en: "Filterable catalogue" },
      { fr: "Fiches produit", en: "Product pages" },
      { fr: "Panier envoyé en commande sur WhatsApp", en: "Cart sent as a WhatsApp order" },
      { fr: "Paiement par mobile money", en: "Mobile money payment" },
    ],
    stack: ["HTML", "CSS", "JavaScript", "Vercel"],
    ...media("passpay", true),
  },
  {
    slug: "karan",
    name: "KARAN",
    url: "https://www.karangn.online",
    kind: "project",
    domain: { fr: "Application éducative", en: "Learning app" },
    summary: {
      fr: "L'élève donne son cours, un Prof IA le transforme en fiches, flashcards, quiz et exercices.",
      en: "Students share their lesson, an AI tutor turns it into notes, flashcards, quizzes and exercises.",
    },
    description: {
      fr: "L'élève donne son cours en texte, en photo ou en document. Un Prof IA le transforme en fiches, flashcards, quiz et exercices, avec un suivi de la progression.",
      en: "Students share their lesson as text, a photo or a document. An AI tutor turns it into notes, flashcards, quizzes and exercises, and tracks their progress.",
    },
    slogan: { fr: "Apprendre devient un jeu.", en: "Learning becomes a game." },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Prof IA en chat", en: "AI tutor chat" },
      { fr: "Révision intelligente", en: "Smart revision" },
      { fr: "Séries, XP, niveaux et badges", en: "Streaks, XP, levels and badges" },
      { fr: "Ligues, défis et duels", en: "Leagues, challenges and duels" },
      { fr: "Multijoueur en salles", en: "Multiplayer rooms" },
      { fr: "Espace « S'entraîner » multi-matières", en: "Multi-subject practice space" },
      { fr: "Installable comme une application", en: "Installable as an app" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Gemini API"],
    ...media("karan", true),
  },
  {
    slug: "carnet-plus",
    name: "Carnet+",
    url: "https://carnet.cbtounkara.online",
    kind: "project",
    domain: { fr: "Cahiers numériques", en: "Digital notebooks" },
    summary: {
      fr: "Tous ses cahiers dans une seule application, au stylet ou au clavier, même sans internet.",
      en: "All your notebooks in a single app, with a stylus or a keyboard, even without internet.",
    },
    description: {
      fr: "Carnet+ range les cours par matière, par cahier et par page. On écrit au stylet, à la souris, au doigt ou au clavier. Tout marche sans connexion, puis se synchronise au retour d'internet.",
      en: "Carnet+ sorts lessons by subject, notebook and page. You write with a stylus, a mouse, a finger or a keyboard. Everything works offline, then syncs when the internet is back. The app is in French.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Matières, cahiers et pages", en: "Subjects, notebooks and pages" },
      { fr: "Stylo, surligneur, gomme et formes", en: "Pen, highlighter, eraser and shapes" },
      { fr: "Plusieurs types de cahiers : notes, histoire, maths, journal", en: "Several notebook types: notes, history, maths, journal" },
      { fr: "Fonctionne hors ligne, avec synchronisation", en: "Works offline, with sync" },
      { fr: "Import et export en PDF", en: "PDF import and export" },
      { fr: "Envoi d'un cahier vers KARAN", en: "Send a notebook to KARAN" },
      { fr: "Installable comme une application", en: "Installable as an app" },
    ],
    stack: ["React", "Vite", "Node.js", "PostgreSQL", "Railway"],
    cover: "/projects/2026/carnet-plus.webp",
    gallery: [],
  },
  {
    slug: "pres-dici",
    name: "Près d’ici",
    url: "https://pres-dici.vercel.app",
    kind: "project",
    domain: { fr: "Réservation de services de beauté", en: "Beauty services booking" },
    summary: {
      fr: "Trouver un pro de la beauté près de chez soi, sur une carte, et prendre rendez-vous.",
      en: "Find a beauty professional nearby, on a map, and book an appointment.",
    },
    description: {
      fr: "Près d’ici rassemble les pros de la beauté du quartier : coiffure, tresses, ongles, maquillage. Chaque pro a sa fiche, ses services et ses horaires. Le paiement dans l'app arrive bientôt.",
      en: "Près d’ici brings together local beauty professionals: hair, braids, nails, make-up. Each one has a profile, services and opening hours. In-app payment is coming soon.",
    },
    slogan: { fr: "Trouve et réserve des services près de chez toi.", en: "Find and book services near you." },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Carte des pros autour de soi", en: "Map of nearby professionals" },
      { fr: "Fiches avec services, photos et avis", en: "Profiles with services, photos and reviews" },
      { fr: "Demande de rendez-vous, que le pro accepte ou refuse", en: "Appointment requests the professional accepts or declines" },
      { fr: "Espace pro : horaires, services, stories", en: "Pro area: opening hours, services, stories" },
      { fr: "Présence confirmée par QR code", en: "Attendance confirmed by QR code" },
      { fr: "Connexion avec Google", en: "Sign in with Google" },
      { fr: "Installable comme une application", en: "Installable as an app" },
    ],
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "Supabase", "Mapbox", "Vercel"],
    ...media("pres-dici", true),
  },
  {
    slug: "doigtee",
    name: "Doigtée",
    url: "https://doigtee.cbtounkara.online",
    kind: "project",
    domain: { fr: "Apprentissage du clavier", en: "Typing tutor" },
    summary: {
      fr: "Apprendre à taper vite sans regarder ses mains : leçons progressives, jeux de frappe et coach.",
      en: "Learn to type fast without looking at your hands: step-by-step lessons, typing games and a coach.",
    },
    description: {
      fr: "Doigtée apprend à taper au clavier les yeux sur l'écran, peu importe le nombre de doigts. Chaque leçon passe par une découverte, un mélange et un test final. Pensée pour ordinateur.",
      en: "Doigtée teaches you to type with your eyes on the screen, however many fingers you use. Each lesson goes through discovery, mixing and a final test. Designed for computers. The app is in French.",
    },
    slogan: { fr: "Apprends à taper sans regarder.", en: "Learn to type without looking." },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Leçons progressives en AZERTY et en QWERTY", en: "Step-by-step lessons for AZERTY and QWERTY" },
      { fr: "Test de niveau", en: "Placement test" },
      { fr: "13 jeux de frappe", en: "13 typing games" },
      { fr: "Coach et suivi des progrès", en: "Coach and progress tracking" },
      { fr: "Caméra en option, pour repérer les regards vers le clavier", en: "Optional camera that spots glances at the keyboard" },
      { fr: "Comptes et sauvegarde en ligne", en: "Accounts and online backup" },
      { fr: "Installable comme une application", en: "Installable as an app" },
    ],
    stack: ["JavaScript", "HTML", "CSS", "Supabase", "Vercel"],
    ...media("doigtee"),
  },
  {
    slug: "dropbrief",
    name: "Dropbrief",
    url: null,
    kind: "project",
    domain: { fr: "Collecte de fichiers clients", en: "Client file collection" },
    summary: {
      fr: "Recevoir tous les fichiers d'un client avec un seul lien, bien rangés, sans courir après.",
      en: "Get every file from a client with a single link, neatly sorted, without chasing anyone.",
    },
    description: {
      fr: "Vous écrivez la liste de ce qu'il vous faut et vous envoyez le lien. Votre client dépose tout dessus, sans créer de compte. Vous voyez ce qui est arrivé et ce qui manque.",
      en: "You write the list of what you need and send the link. Your client drops everything there, without an account. You see what has arrived and what is missing.",
    },
    slogan: { fr: "Les fichiers de vos clients, en un seul lien.", en: "Your clients' files, in a single link." },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Un seul lien par demande", en: "A single link per request" },
      { fr: "Listes prêtes : site web, graphisme, vidéo, comptabilité, immobilier", en: "Ready-made lists: website, design, video, accounting, real estate" },
      { fr: "Fichiers et textes, sans compte pour le client", en: "Files and texts, no account for the client" },
      { fr: "Valider un élément ou demander une autre version", en: "Approve an item or ask for another version" },
      { fr: "Message de rappel prêt à envoyer", en: "Reminder message ready to send" },
      { fr: "Tout télécharger d'un coup", en: "Download everything at once" },
      { fr: "En français et en anglais", en: "In French and English" },
    ],
    stack: ["JavaScript", "HTML", "CSS", "Supabase", "Vercel"],
    cover: "/projects/2026/dropbrief.webp",
    portrait: { cover: "/projects/2026/dropbrief-mobile.webp" },
    gallery: ["/projects/2026/dropbrief-1.webp", "/projects/2026/dropbrief-mobile.webp"],
  },

  // Site fait pour un client
  {
    slug: "fete-des-couleurs",
    name: "La Fête des Couleurs",
    url: "https://www.lafetedescouleurs.com",
    kind: "client",
    domain: { fr: "Festival et billetterie en ligne", en: "Festival and online ticketing" },
    summary: {
      fr: "Site de festival avec billetterie en ligne, billets sécurisés par QR code et paiement Airtel Money.",
      en: "A festival website with online ticketing, QR-code secured tickets and Airtel Money payment.",
    },
    description: {
      fr: "Le site du festival vend les billets en ligne. Chaque billet est sécurisé par un QR code et se paie avec Airtel Money. Les albums photo se gèrent depuis une page admin.",
      en: "The festival website sells tickets online. Every ticket is secured by a QR code and paid with Airtel Money. Photo albums are managed from an admin page.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Billetterie en ligne, billets sécurisés par QR code", en: "Online ticketing with QR-code secured tickets" },
      { fr: "Paiement Airtel Money", en: "Airtel Money payment" },
      { fr: "Admin protégée par mot de passe : créer un album, ajouter ou retirer des photos", en: "Password-protected admin: create albums, add or remove photos" },
      { fr: "Données et photos stockées sur Vercel", en: "Data and photos stored on Vercel" },
    ],
    stack: ["Next.js", "Vercel"],
    ...media("fete-des-couleurs"),
  },

  // ——— Démos : projets de démonstration, pas de clients réels ———
  {
    slug: "kora-festival",
    name: "Kora Festival",
    url: "https://festival-kora.vercel.app",
    kind: "demo",
    domain: { fr: "Festival de musique", en: "Music festival" },
    summary: {
      fr: "Démo de site pour un festival de musique de 3 jours, avec line-up, programme et billets.",
      en: "Demo website for a 3-day music festival, with line-up, schedule and tickets.",
    },
    description: {
      fr: "Site de festival de musique (3 jours de concerts), avec le line-up, le programme, les billets et les infos pratiques.",
      en: "A music festival website (3 days of concerts), with the line-up, schedule, tickets and practical information.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Line-up", en: "Line-up" },
      { fr: "Programme des 3 jours", en: "3-day schedule" },
      { fr: "Billets", en: "Tickets" },
      { fr: "Infos pratiques", en: "Practical information" },
    ],
    stack: TO_CONFIRM,
    ...media("kora-festival"),
  },
  {
    slug: "tt-station",
    name: "TT Station",
    url: "https://tt-station.vercel.app",
    kind: "demo",
    domain: { fr: "Marque streetwear", en: "Streetwear brand" },
    summary: {
      fr: "Démo de site de marque streetwear, avec collection et commande via WhatsApp.",
      en: "Demo website for a streetwear brand, with a collection and WhatsApp ordering.",
    },
    description: {
      fr: "Site de marque streetwear, avec la collection et la commande via WhatsApp.",
      en: "A streetwear brand website, with the collection and ordering via WhatsApp.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Collection", en: "Collection" },
      { fr: "Commande via WhatsApp", en: "Ordering via WhatsApp" },
    ],
    stack: TO_CONFIRM,
    ...media("tt-station"),
  },
  {
    slug: "groupe-nimba",
    name: "Groupe Nimba",
    url: "https://nimba-group.vercel.app",
    kind: "demo",
    domain: { fr: "BTP, immobilier, import-export", en: "Construction, real estate, import-export" },
    summary: {
      fr: "Démo de site institutionnel pour un groupe BTP, immobilier et import-export.",
      en: "Demo corporate website for a construction, real estate and import-export group.",
    },
    description: {
      fr: "Site institutionnel d'un groupe BTP, immobilier et import-export, qui présente ses 3 pôles d'activité.",
      en: "A corporate website for a construction, real estate and import-export group, presenting its 3 business divisions.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Présentation du groupe", en: "Group presentation" },
      { fr: "3 pôles d'activité : BTP, immobilier, import-export", en: "3 divisions: construction, real estate, import-export" },
    ],
    stack: TO_CONFIRM,
    ...media("groupe-nimba"),
  },
  {
    slug: "le-baobab",
    name: "Le Baobab",
    url: "https://le-baobab-beta.vercel.app",
    kind: "demo",
    domain: { fr: "Restaurant", en: "Restaurant" },
    summary: {
      fr: "Démo de site de restaurant, avec menu, galerie et réservation de table.",
      en: "Demo restaurant website, with menu, gallery and table booking.",
    },
    description: {
      fr: "Site de restaurant, avec le menu, une galerie, le contact et la réservation de table.",
      en: "A restaurant website, with the menu, a gallery, contact details and table booking.",
    },
    role: ROLE_DESIGN_DEV,
    features: [
      { fr: "Menu", en: "Menu" },
      { fr: "Galerie", en: "Gallery" },
      { fr: "Contact", en: "Contact" },
      { fr: "Réservation de table", en: "Table booking" },
    ],
    stack: TO_CONFIRM,
    ...media("le-baobab"),
  },
  {
    slug: "serenite-spa",
    name: "Sérénité Spa",
    url: "https://spa-model.vercel.app",
    kind: "demo",
    domain: { fr: "Institut bien-être et spa", en: "Wellness spa" },
    summary: {
      fr: "Démo de site pour un institut bien-être et spa.",
      en: "Demo website for a wellness spa.",
    },
    description: {
      fr: "Site d'institut bien-être et spa.",
      en: "A wellness spa website.",
    },
    role: ROLE_DESIGN_DEV,
    features: TO_CONFIRM,
    stack: TO_CONFIRM,
    ...media("serenite-spa"),
  },
];

export const REAL_PROJECTS = PROJECTS.filter((p) => p.kind === "project");
export const CLIENTS = PROJECTS.filter((p) => p.kind === "client");
export const DEMOS = PROJECTS.filter((p) => p.kind === "demo");

export function getProject(slug: string): Project | undefined {
  return PROJECTS.find((p) => p.slug === slug);
}

/** Valeur confirmée, ou `null` si elle vaut encore « À CONFIRMER ». */
export function confirmed<T>(value: T | ToConfirm): T | null {
  return value === TO_CONFIRM ? null : value;
}

export const domainOf = (url: string) => new URL(url).hostname.replace(/^www\./, "");
