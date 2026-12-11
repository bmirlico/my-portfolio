import type { Locale } from "~/lib/paths";

/** A string in every supported language. */
export type T = Record<Locale, string>;

// Beehiiv subscribe forms (Subscribers > Subscribe forms), one per locale and button style.
export const BEEHIIV_FORMS = {
  en: { default: "2cb32f6e-12a9-4b52-af5b-147a75f99cc7", accent: "e59b17a3-f09d-495a-aab7-7479455200dc" },
  fr: { default: "ed885f70-5003-4690-adde-6d6799169aa6", accent: "80cca957-9998-40c0-8a38-b10f724cc6f0" },
} as const;

export const PERSON = {
  name: "Bastien Mirlicourtois",
  email: "bastienmirlicourtois@gmail.com",
  photo: "/images/profile.webp",
  photoJpeg: "/profile.jpeg",
  cv: "/Bastien_Mirlicourtois_CV.pdf",
  x: { handle: "bmirlico", url: "https://x.com/bmirlico" },
  linkedin: "https://www.linkedin.com/in/bastien-mirlicourtois/",
  github: "https://github.com/bmirlico",
  // Beehiiv's own subscribe page, behind the stand-in shown while the embedded form loads.
  newsletterSubscribe: "https://thelearningmachine.beehiiv.com/subscribe",
  jobTitle: { en: "Product engineer", fr: "Product engineer" } satisfies T,
};

export type Project = {
  name: string;
  url: string;
  initial: string;
  color: string;
  glow: string;
  badge: T;
  badgeAccent: boolean;
  description: T;
  tags: string[];
  image: string;
  imageAlt: T;
};

export const PROJECTS: Project[] = [
  {
    name: "ModelExpiry",
    url: "https://modelexpiry.com",
    initial: "M",
    color: "#FFB224",
    glow: "#3a2606",
    badge: { en: "In progress", fr: "En cours" },
    badgeAccent: false,
    description: {
      en: "Finds the AI model IDs in your code that providers are about to retire, warns you before the shutdown, and opens the pull request to the replacement.",
      fr: "Repère dans ton code les modèles d'IA que les fournisseurs vont bientôt retirer, te prévient avant l'arrêt et ouvre la pull request vers le remplaçant.",
    },
    tags: ["Next.js", "Inngest", "GitHub App", "Postgres"],
    image: "/images/mx-dashboard.webp",
    imageAlt: { en: "ModelExpiry dashboard", fr: "Tableau de bord de ModelExpiry" },
  },
  {
    name: "Elderly",
    url: "https://elderly.cc",
    initial: "E",
    color: "#7A70FF",
    glow: "#241f5c",
    badge: { en: "1st of 25 teams", fr: "1er sur 25 équipes" },
    badgeAccent: true,
    description: {
      en: "An AI phone companion that calls elderly people every day, notices what has changed, and texts the family on a bad day.",
      fr: "Un compagnon téléphonique IA qui appelle les personnes âgées chaque jour, remarque ce qui a changé et prévient la famille par SMS quand ça ne va pas.",
    },
    tags: ["ElevenLabs", "Twilio", "FastAPI", "React"],
    image: "/images/elderly-hero.webp",
    imageAlt: { en: "Elderly landing page", fr: "Page d'accueil d'Elderly" },
  },
];

export type TimelineItem = { name: string; logo: string; role: T; dates: T; url: string };

export const EXPERIENCE: TimelineItem[] = [
  {
    name: "Wonderful",
    logo: "/logos/wonderful.png",
    url: "https://www.wonderful.ai",
    role: { en: "Deployment strategist · applied AI", fr: "Deployment strategist · IA appliquée" },
    dates: { en: "2026, now", fr: "2026, aujourd'hui" },
  },
  {
    name: "Faks",
    logo: "/logos/faks.png",
    url: "https://www.faks.co",
    role: { en: "Full-stack engineer · B2B SaaS for pharmacies", fr: "Ingénieur full-stack · SaaS B2B pour les pharmacies" },
    dates: { en: "2025 to 2026", fr: "2025 à 2026" },
  },
  {
    name: "Advancy",
    logo: "/logos/advancy.png",
    url: "https://www.advancy.com",
    role: { en: "Strategy and data consultant", fr: "Consultant en stratégie et data" },
    dates: { en: "2020 to 2023", fr: "2020 à 2023" },
  },
];

export const EDUCATION: TimelineItem[] = [
  {
    name: "42 Paris",
    logo: "/logos/42.png",
    url: "https://42.fr",
    role: { en: "Bachelor of Science in computer science", fr: "Bachelor of Science en informatique" },
    dates: { en: "2022 to 2024", fr: "2022 à 2024" },
  },
  {
    name: "ESCP Business School",
    logo: "/logos/escp.png",
    url: "https://escp.eu",
    role: { en: "Master in management, corporate finance", fr: "Master in management, finance d'entreprise" },
    dates: { en: "2014 to 2019", fr: "2014 à 2019" },
  },
];

/** Hand-made typographic covers for newsletter issues, keyed by article slug. */
export const ISSUE_COVERS: Record<string, { text: string; bg: string; fg: string }> = {
  "web-security-101-how-attackers-borrow-your-identity-and-how-to-stop-them": {
    text: "<script>\nsteal()",
    bg: "#E5484D",
    fg: "#170404",
  },
  "what-is-a-systems-state-the-concept-i-didnt-understand-at-first": {
    text: "state =\nf(time)",
    bg: "#FFB224",
    fg: "#1a1000",
  },
  "why-i-created-the-learning-machine": {
    text: "starting\nover, at 31",
    bg: "#EDEDEF",
    fg: "#0B0B0C",
  },
};

/** Fallback palette for issues without a hand-made cover. */
export const COVER_PALETTE = [
  { bg: "#7A70FF", fg: "#0a0820" },
  { bg: "#3E9B6F", fg: "#03140c" },
  { bg: "#4292FA", fg: "#020b1a" },
  { bg: "#F5A3C7", fg: "#1f0712" },
  { bg: "#62C7D8", fg: "#021418" },
  { bg: "#C8553D", fg: "#1a0703" },
];
