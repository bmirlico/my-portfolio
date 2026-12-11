import type { Locale, Page } from "~/lib/paths";

const en = {
  nav: { home: "Home", newsletter: "Newsletter", tweets: "Tweets", about: "About" } satisfies Record<Page, string>,
  subscribe: "Subscribe",
  switchLanguage: "Lire en français",
  skipToContent: "Skip to content",
  meta: {
    home: {
      title: "Bastien Mirlicourtois · Product engineer in Paris",
      description:
        "Product engineer in Paris. Ex strategy consultant, 42 graduate. I build AI products like ModelExpiry and Elderly, and write The Learning Machine newsletter.",
    },
    newsletter: {
      title: "The Learning Machine · Newsletter by Bastien Mirlicourtois",
      description:
        "What I didn't understand the first time, written down. A free newsletter on system design, web security, AI agents and learning to code late.",
    },
    tweets: {
      title: "Tweets · Bastien Mirlicourtois",
      description: "What Bastien Mirlicourtois posts on X, newest first.",
    },
    about: {
      title: "About · Bastien Mirlicourtois",
      description:
        "Bastien Mirlicourtois went from strategy consulting to software engineering. His story, and his activity on GitHub, X and LinkedIn.",
    },
    notFound: { title: "Page not found · Bastien Mirlicourtois", description: "This page does not exist." },
  } satisfies Record<Page | "notFound", { title: string; description: string }>,
  home: {
    lead: "Product engineer in Paris. I spent <b>3 years</b> in strategy consulting, then started over at <b>42</b>. Today I build <b>AI products</b> and deploy them for real customers.",
    newsletterTitle: "The Learning Machine",
    newsletterDescription: "My newsletter: what I didn't understand the first time, written down.",
    email: "Email",
    building: "What I'm building",
    moreOnGithub: "More on GitHub",
    moreOnGithubDescription: "CallClaw, Transcendance, Minishell and the rest.",
    experience: "Experience",
    downloadCv: "Download CV",
    education: "Education",
  },
  agent: {
    talk: "Talk to my agent",
    call: "Call my agent",
    connecting: "Connecting…",
    listening: "Listening",
    speaking: "Speaking",
    end: "End",
    micDenied: "Microphone access is needed to talk to my agent.",
    failed: "Could not reach my agent. Try again in a moment.",
  },
  form: {
    placeholder: "you@example.com",
    emailLabel: "Email address",
    sending: "Subscribing…",
    success: "Check your inbox to confirm your subscription.",
    already: "You're already subscribed. Thanks!",
    invalid: "That email doesn't look right.",
    fallback: "Something went wrong. You can subscribe on",
  },
  newsletter: {
    tagline: "What I didn't understand the first time, written down.",
    small: "Free. A new issue every few weeks. Unsubscribe anytime.",
    topics: ["System design", "Web security", "AI agents", "Learning to code, late"],
    featured: "Featured",
    all: "All issues",
    latest: "Latest issues",
    search: "Search issues",
    noResults: "No issue matches your search.",
    minRead: "min",
    ctaTitle: "Get the next issue in your inbox",
    ctaText: "No spam. Just the write-up, every few weeks.",
  },
  article: {
    back: "All issues",
    by: "By",
    newer: "Newer",
    older: "Older",
    inEnglish: "",
  },
  tweets: {
    tagline: "What I post on X, newest first.",
    count: (n: number) => `${n} ${n === 1 ? "tweet" : "tweets"}`,
    follow: "Follow",
    search: "Search tweets",
    noResults: "No tweet matches your search.",
    emptyTitle: "Tweets are on their way",
    emptyText: "This page fills itself from X every few hours. In the meantime, everything is on my profile.",
    emptyCta: "See @bmirlico on X",
  },
  about: {
    title: "About me",
    bio: [
      `Hi, I'm Bastien. I'm a product engineer in Paris, and today I'm a deployment strategist at <a href="https://www.wonderful.ai">Wonderful</a>, where I put AI agents in front of real customers.`,
      `I didn't start as an engineer. I studied management at ESCP and spent three years in strategy consulting at Advancy, building market models in Python. In 2022 I started over at <a href="https://42.fr">42</a>, in C. Since then I've shipped Rails and React at Faks, won the {Tech: Europe} Paris AI Hackathon with <a href="https://elderly.cc">Elderly</a>, and started building <a href="https://modelexpiry.com">ModelExpiry</a>.`,
      `I write about what I didn't understand the first time in <a href="/newsletter">The Learning Machine</a>. Here is where to find me, and what I've been up to lately.`,
    ],
    contributions: (n: number) => `${n.toLocaleString("en")} contributions in the last year`,
    posts: (n: number) => `${n.toLocaleString("en")} posts in the last year`,
    engagements: (n: number) => `${n.toLocaleString("en")} engagements in the last year`,
    units: {
      contribution: ["contribution", "contributions"],
      post: ["post", "posts"],
      engagement: ["engagement", "engagements"],
    },
    less: "less",
    more: "more",
    updated: (date: string) => `Updated ${date}.`,
  },
  notFound: {
    title: "Page not found",
    text: "This page doesn't exist, or it moved.",
    back: "Back home",
  },
  footer: {
    rights: "Bastien Mirlicourtois",
  },
};

export type Dict = typeof en;

const fr: Dict = {
  nav: { home: "Accueil", newsletter: "Newsletter", tweets: "Tweets", about: "À propos" },
  subscribe: "S'abonner",
  switchLanguage: "Read in English",
  skipToContent: "Aller au contenu",
  meta: {
    home: {
      title: "Bastien Mirlicourtois · Product engineer à Paris",
      description:
        "Product engineer à Paris. Ancien consultant en stratégie, diplômé de 42. Je construis des produits IA comme ModelExpiry et Elderly, et j'écris la newsletter The Learning Machine.",
    },
    newsletter: {
      title: "The Learning Machine · La newsletter de Bastien Mirlicourtois",
      description:
        "Ce que je n'ai pas compris du premier coup, mis par écrit. Une newsletter gratuite sur le system design, la sécurité web, les agents IA et apprendre à coder sur le tard.",
    },
    tweets: {
      title: "Tweets · Bastien Mirlicourtois",
      description: "Ce que Bastien Mirlicourtois publie sur X, du plus récent au plus ancien.",
    },
    about: {
      title: "À propos · Bastien Mirlicourtois",
      description:
        "Bastien Mirlicourtois est passé du conseil en stratégie au développement logiciel. Son parcours, et son activité sur GitHub, X et LinkedIn.",
    },
    notFound: { title: "Page introuvable · Bastien Mirlicourtois", description: "Cette page n'existe pas." },
  },
  home: {
    lead: "Product engineer à Paris. J'ai passé <b>3 ans</b> dans le conseil en stratégie, puis j'ai tout recommencé à <b>42</b>. Aujourd'hui, je construis des <b>produits IA</b> et je les déploie chez de vrais clients.",
    newsletterTitle: "The Learning Machine",
    newsletterDescription: "Ma newsletter : ce que je n'ai pas compris du premier coup, mis par écrit.",
    email: "Email",
    building: "Ce que je construis",
    moreOnGithub: "Plus sur GitHub",
    moreOnGithubDescription: "CallClaw, Transcendance, Minishell et le reste.",
    experience: "Expérience",
    downloadCv: "Télécharger le CV",
    education: "Formation",
  },
  agent: {
    talk: "Parler à mon agent",
    call: "Appeler mon agent",
    connecting: "Connexion…",
    listening: "Il écoute",
    speaking: "Il parle",
    end: "Raccrocher",
    micDenied: "Il faut autoriser le micro pour parler à mon agent.",
    failed: "Impossible de joindre mon agent. Réessaie dans un instant.",
  },
  form: {
    placeholder: "toi@exemple.com",
    emailLabel: "Adresse email",
    sending: "Inscription…",
    success: "Regarde ta boîte mail pour confirmer ton inscription.",
    already: "Tu es déjà inscrit. Merci !",
    invalid: "Cette adresse email ne semble pas valide.",
    fallback: "Un problème est survenu. Tu peux t'inscrire sur",
  },
  newsletter: {
    tagline: "Ce que je n'ai pas compris du premier coup, mis par écrit.",
    small: "Gratuit. Un nouveau numéro toutes les quelques semaines. Désinscription en un clic.",
    topics: ["System design", "Sécurité web", "Agents IA", "Apprendre à coder sur le tard"],
    featured: "À la une",
    all: "Tous les numéros",
    latest: "Derniers numéros",
    search: "Rechercher un numéro",
    noResults: "Aucun numéro ne correspond à ta recherche.",
    minRead: "min",
    ctaTitle: "Reçois le prochain numéro par email",
    ctaText: "Pas de spam. Juste l'article, toutes les quelques semaines.",
  },
  article: {
    back: "Tous les numéros",
    by: "Par",
    newer: "Plus récent",
    older: "Plus ancien",
    inEnglish: "Cet article est en anglais.",
  },
  tweets: {
    tagline: "Ce que je publie sur X, du plus récent au plus ancien.",
    count: (n: number) => `${n} ${n === 1 ? "tweet" : "tweets"}`,
    follow: "Suivre",
    search: "Rechercher un tweet",
    noResults: "Aucun tweet ne correspond à ta recherche.",
    emptyTitle: "Les tweets arrivent",
    emptyText: "Cette page se remplit toute seule depuis X toutes les quelques heures. En attendant, tout est sur mon profil.",
    emptyCta: "Voir @bmirlico sur X",
  },
  about: {
    title: "À propos",
    bio: [
      `Salut, moi c'est Bastien. Je suis product engineer à Paris, et aujourd'hui deployment strategist chez <a href="https://www.wonderful.ai">Wonderful</a>, où je mets des agents IA face à de vrais clients.`,
      `Je n'ai pas commencé comme ingénieur. J'ai fait l'ESCP, puis trois ans de conseil en stratégie chez Advancy, à construire des modèles de marché en Python. En 2022, j'ai tout recommencé à <a href="https://42.fr">42</a>, en C. Depuis, j'ai livré du Rails et du React chez Faks, gagné le {Tech: Europe} Paris AI Hackathon avec <a href="https://elderly.cc">Elderly</a>, et commencé à construire <a href="https://modelexpiry.com">ModelExpiry</a>.`,
      `J'écris sur ce que je n'ai pas compris du premier coup dans <a href="/fr/newsletter">The Learning Machine</a>. Voici où me trouver, et ce que j'ai fait ces derniers temps.`,
    ],
    contributions: (n: number) => `${n.toLocaleString("fr")} contributions sur les 12 derniers mois`,
    posts: (n: number) => `${n.toLocaleString("fr")} posts sur les 12 derniers mois`,
    engagements: (n: number) => `${n.toLocaleString("fr")} interactions sur les 12 derniers mois`,
    units: {
      contribution: ["contribution", "contributions"],
      post: ["post", "posts"],
      engagement: ["interaction", "interactions"],
    },
    less: "moins",
    more: "plus",
    updated: (date: string) => `Mis à jour le ${date}.`,
  },
  notFound: {
    title: "Page introuvable",
    text: "Cette page n'existe pas, ou elle a déménagé.",
    back: "Retour à l'accueil",
  },
  footer: {
    rights: "Bastien Mirlicourtois",
  },
};

export const DICTS: Record<Locale, Dict> = { en, fr };
