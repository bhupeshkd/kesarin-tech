/**
 * Knowledge base + matcher for the on-site Kesarin Tech Assistant.
 *
 * Runs entirely in the browser (no API, no cost, works on static hosting). A visitor's
 * typed question is scored against each topic's keywords and the best topic's answer is
 * returned, with optional action buttons and follow-up suggestions. Answers stay honest:
 * no invented prices, timelines, clients or team size.
 */

export type AssistantAction =
  | { type: "project"; label: string }
  | { type: "section"; label: string; href: string }
  | { type: "email"; label: string }
  | { type: "whatsapp"; label: string };

export type TopicId =
  | "greeting"
  | "services"
  | "ai"
  | "software"
  | "web"
  | "integrations"
  | "mobile"
  | "pricing"
  | "timeline"
  | "process"
  | "idea"
  | "small-business"
  | "support"
  | "tech"
  | "work"
  | "about"
  | "location"
  | "contact"
  | "human"
  | "thanks"
  | "bye"
  | "fallback";

export type Topic = {
  id: TopicId;
  /** term → weight. Multi-word terms match as phrases. Default-ish weight is 2. */
  keywords: Record<string, number>;
  answer: string;
  actions?: AssistantAction[];
  followUps?: TopicId[];
  /** "What kind of question" topics (cost, time): win whenever one of their keywords appears. */
  priority?: boolean;
};

/** Short question labels used for follow-up chips, keyed by the topic they lead to. */
export const FOLLOW_UP_LABELS: Partial<Record<TopicId, string>> = {
  services: "What services do you offer?",
  ai: "Can you build AI solutions?",
  software: "Admin panels & dashboards?",
  web: "Do you build websites?",
  integrations: "Can you connect my tools?",
  pricing: "How much does it cost?",
  timeline: "How long does a project take?",
  process: "How does working with you work?",
  idea: "Can I bring my own idea?",
  "small-business": "Do you work with small businesses?",
  mobile: "Do you build mobile apps?",
  location: "Where are you based?",
  support: "Do you offer support after launch?",
  tech: "Which technologies do you use?",
  work: "What have you built?",
  about: "What is Kesarin Tech?",
  contact: "How do I contact you?",
};

export const STARTER_TOPICS: TopicId[] = ["services", "pricing", "timeline", "idea"];

const PROJECT: AssistantAction = { type: "project", label: "Discuss your project" };

export const TOPICS: Topic[] = [
  {
    id: "greeting",
    keywords: { hi: 3, hello: 3, hey: 3, namaste: 3, hii: 3, "good morning": 3, "good evening": 3, yo: 2 },
    answer:
      "Hello! 👋 I can tell you what we build, what projects usually cost, how long they take, and how to get started. What's on your mind?",
    followUps: ["services", "pricing", "idea"],
  },
  {
    id: "services",
    keywords: {
      service: 3, services: 3, offer: 3, provide: 2, "what do you do": 4, "what can you": 3, build: 1, help: 1, kaam: 2, expertise: 2,
    },
    answer:
      "We build five things:\n• Business websites — corporate, startup, portfolio and landing pages\n• Admin panels — dashboards to manage users, content and data in one place\n• E-commerce stores — catalogues, cart, checkout and payment gateways\n• Internal dashboards & business systems — sales, employee, inventory and analytics tools\n• Automation & AI solutions — CRM/WhatsApp/email automation, AI chatbots and API integrations\n\nTell me what you're trying to achieve and I'll point you the right way.",
    actions: [{ type: "section", label: "See services", href: "#services" }, PROJECT],
    followUps: ["ai", "web", "pricing"],
  },
  {
    id: "ai",
    keywords: {
      ai: 4, "artificial intelligence": 4, llm: 4, gpt: 3, chatgpt: 3, chatbot: 4, bot: 3, agent: 3, agents: 3, automation: 3,
      automate: 3, automated: 3, workflow: 3, "machine learning": 3, ml: 2, assistant: 2,
    },
    answer:
      "Yes — practical AI is one of our main areas. We build AI assistants and chatbots grounded in your own information, LLM-powered features inside your apps, and automations that take repetitive work (data entry, follow-ups, reports) off your team. We're honest about what AI can and can't do reliably, and keep a human in the loop where accuracy matters.",
    actions: [PROJECT, { type: "section", label: "What we're building", href: "#work" }],
    followUps: ["pricing", "integrations", "process"],
  },
  {
    id: "software",
    keywords: {
      software: 3, "custom software": 4, dashboard: 3, dashboards: 3, crm: 2, erp: 3, "internal tool": 3, backend: 3, api: 2,
      apis: 2, portal: 2, system: 2, inventory: 3, billing: 2, management: 2,
      "admin panel": 5, admin: 4, panel: 3, "internal dashboard": 5, "internal dashboards": 5,
      employee: 3, employees: 3, sales: 2, analytics: 3, "role management": 4, users: 2,
    },
    answer:
      "Yes. We build custom admin panels (users and roles, content, products and data from one dashboard) and internal business systems (sales/CRM dashboards, employee management, inventory tracking and analytics). Everything is shaped around how your team actually works — you don't need a full spec; we'll help you define a sensible first version.",
    actions: [PROJECT],
    followUps: ["pricing", "timeline", "tech"],
  },
  {
    id: "web",
    keywords: {
      website: 4, websites: 4, site: 3, "web app": 4, "web application": 4, webapp: 4, landing: 3, "landing page": 4, ecommerce: 3,
      "e commerce": 3, shop: 2, store: 2, portfolio: 1, redesign: 3, seo: 2, wordpress: 2,
    },
    answer:
      "Yes — business websites (corporate, startup, portfolio, landing pages and service-based sites) that are responsive, fast and easy to update. We also build e-commerce stores with catalogues, cart, checkout and payment gateways. If your site needs an admin panel or automation behind it, we can combine those into the same project.",
    actions: [PROJECT, { type: "section", label: "See services", href: "#services" }],
    followUps: ["pricing", "timeline", "support"],
  },
  {
    id: "integrations",
    keywords: {
      integrate: 4, integration: 4, integrations: 4, connect: 3, sync: 3, webhook: 3, webhooks: 3, payment: 3, payments: 3,
      razorpay: 3, stripe: 3, whatsapp: 2, "google sheets": 3, sheets: 2, zapier: 3, "third party": 3, tally: 3,
    },
    answer:
      "Yes — we connect the tools you already use (CRM, WhatsApp and other messaging, payment gateways like Razorpay or Stripe, Google Sheets, third-party APIs) so information flows automatically instead of being re-typed by hand.",
    actions: [PROJECT],
    followUps: ["ai", "pricing", "process"],
  },
  {
    id: "mobile",
    keywords: { mobile: 3, android: 4, ios: 4, iphone: 3, "mobile app": 5, "phone app": 4, "play store": 4, "app store": 4, app: 1 },
    answer:
      "Our focus is web applications — and everything we build works well on phones. For many businesses a mobile-friendly web app (which can be installed to the home screen) does the job without the cost of separate Android and iOS apps. If you specifically need a store app, tell us about it and we'll give you an honest view of the best route.",
    actions: [PROJECT],
    followUps: ["web", "pricing"],
  },
  {
    id: "pricing",
    keywords: {
      price: 5, pricing: 5, cost: 5, costs: 5, charge: 4, charges: 4, fee: 4, fees: 4, budget: 4, quote: 4, quotation: 4, rate: 3,
      rates: 3, expensive: 3, cheap: 3, afford: 3, "how much": 5, kitna: 5, paisa: 4, kharcha: 5, rupees: 3, inr: 3, payment: 1,
    },
    priority: true,
    answer:
      "It depends on scope, so we quote per project after understanding what you need. Most projects start from around ₹10,000, and the inquiry form has budget ranges from ₹10,000 up to ₹1 Lakh+. We agree the price and what's included before any work begins — no surprises.",
    actions: [{ type: "project", label: "Get a quote" }],
    followUps: ["timeline", "process", "small-business"],
  },
  {
    id: "timeline",
    keywords: {
      time: 3, timeline: 5, long: 3, "how long": 5, duration: 4, deadline: 4, fast: 3, quick: 2, quickly: 2, weeks: 3, days: 2,
      months: 3, deliver: 3, delivery: 3, urgent: 4, "kitne din": 5, kab: 3, when: 1,
    },
    priority: true,
    answer:
      "It depends on scope. A simple website is much quicker than a custom app with logins and integrations. After a short discovery chat we give you an honest timeline with milestones, and you can review progress as we build. If you have a hard deadline, mention it in your inquiry.",
    actions: [PROJECT],
    followUps: ["process", "pricing"],
  },
  {
    id: "process",
    keywords: {
      process: 5, work: 1, "how does": 2, "working with": 4, steps: 4, stages: 4, start: 1, approach: 3, methodology: 3,
      procedure: 3, "how do you work": 5,
    },
    answer:
      "We work in four stages:\n1. Discovery — understand your business requirements and challenges\n2. Planning & Architecture — define the scope, technical approach and roadmap\n3. Development — build, integrate and test, with progress you can review\n4. Delivery & Improvement — deploy, gather feedback and provide agreed support",
    actions: [{ type: "section", label: "See our process", href: "#process" }, PROJECT],
    followUps: ["timeline", "pricing", "support"],
  },
  {
    id: "idea",
    keywords: { idea: 5, ideas: 5, concept: 3, "own idea": 5, startup: 2, mvp: 4, prototype: 4, specification: 3, spec: 3, plan: 1 },
    answer:
      "Absolutely — that's how we like to work. You don't need a finished specification. Describe the problem in a few sentences, even roughly, and we'll help you think through scope, feasibility and a sensible first version (MVP).",
    actions: [{ type: "project", label: "Share your idea" }],
    followUps: ["pricing", "timeline", "process"],
  },
  {
    id: "small-business",
    keywords: {
      "small business": 5, "small businesses": 5, smb: 4, startups: 4, startup: 3, shop: 1, local: 2, freelancer: 3, individual: 3,
      small: 2, msme: 4,
    },
    answer:
      "Yes. We're a young company ourselves, so we understand starting small. We size projects sensibly for startups and growing businesses and are transparent about scope and cost before work begins.",
    actions: [PROJECT],
    followUps: ["pricing", "idea"],
  },
  {
    id: "support",
    keywords: {
      support: 4, maintenance: 5, maintain: 4, "after launch": 5, updates: 3, update: 2, bug: 3, bugs: 3, fix: 2, hosting: 4,
      host: 3, deploy: 3, deployment: 3, warranty: 3, ongoing: 3,
    },
    answer:
      "Yes. Support after launch is agreed per project — fixes, small updates, monitoring and help with hosting as needed. Exactly what's included is written into your agreement before we start.",
    actions: [PROJECT],
    followUps: ["pricing", "process"],
  },
  {
    id: "tech",
    keywords: {
      tech: 4, technology: 4, technologies: 4, stack: 5, language: 3, languages: 3, framework: 4, react: 4, next: 3, nextjs: 4,
      python: 4, django: 4, node: 4, database: 4, postgres: 4, postgresql: 4, mysql: 4, supabase: 4, typescript: 4,
    },
    answer:
      "Our core stack: React, Next.js, TypeScript and Tailwind CSS on the frontend; Python, Django and Node.js for backends and APIs; PostgreSQL, MySQL, SQLite and Supabase for data; plus LLM applications, AI agents and workflow automation. We pick what can be supported for years, not what's trendy.",
    actions: [{ type: "section", label: "See tech stack", href: "#stack" }],
    followUps: ["services", "support"],
  },
  {
    id: "work",
    keywords: {
      portfolio: 4, projects: 3, project: 1, examples: 4, example: 3, "case study": 5, "case studies": 5, clients: 4, client: 3,
      "past work": 5, experience: 3, built: 2, demo: 3, reviews: 3, testimonials: 4,
    },
    answer:
      "We're a new company, so instead of client case studies we show what we're building ourselves — including this website and its admin dashboard, an AI-powered business assistant, and workflow automation experiments. We'd rather be honest than show borrowed logos.",
    actions: [{ type: "section", label: "What we're building", href: "#work" }],
    followUps: ["about", "process"],
  },
  {
    id: "about",
    keywords: {
      about: 3, who: 3, founder: 5, team: 4, company: 3, "kesarin tech": 2, kesarin: 2, background: 3, "who are you": 5,
      "who is behind": 5, owner: 4,
    },
    answer:
      "Kesarin Tech is an emerging technology company from India, focused on intelligent software, AI-powered solutions and business automation. We build with purpose — starting with the problem, keeping systems simple, and being upfront about cost and scope.",
    actions: [{ type: "section", label: "About us", href: "#about" }],
    followUps: ["work", "services"],
  },
  {
    id: "location",
    keywords: {
      location: 5, located: 5, where: 3, india: 4, city: 3, office: 4, remote: 4, abroad: 5, international: 5, country: 3,
      usa: 5, uk: 5, overseas: 5, visit: 2,
    },
    answer:
      "We're based in India and work remotely with clients in India and abroad. Calls, updates and reviews all happen online, so location isn't a barrier.",
    actions: [{ type: "email", label: "Email us" }, PROJECT],
    followUps: ["contact", "process"],
  },
  {
    id: "contact",
    keywords: {
      contact: 5, email: 4, mail: 3, phone: 4, call: 4, number: 3, whatsapp: 3, reach: 4, talk: 2, meeting: 3, "get in touch": 5,
      message: 2,
    },
    answer:
      "The quickest way is the short project form — it takes about a minute and we reply within 1–2 business days. You can also email us directly.",
    actions: [PROJECT, { type: "email", label: "Email us" }, { type: "whatsapp", label: "WhatsApp" }],
    followUps: ["pricing", "process"],
  },
  {
    id: "human",
    keywords: { human: 5, person: 4, "real person": 6, agent: 1, someone: 3, representative: 4, staff: 3, "talk to": 4, speak: 4 },
    answer:
      "Of course — a real person reads every inquiry. Send the project form or an email and our team will reply personally within 1–2 business days.",
    actions: [PROJECT, { type: "email", label: "Email us" }, { type: "whatsapp", label: "WhatsApp" }],
  },
  {
    id: "thanks",
    keywords: { thanks: 5, thank: 5, thx: 5, dhanyavad: 5, shukriya: 5, great: 2, awesome: 2, cool: 2, ok: 1, okay: 1, nice: 2 },
    answer: "You're welcome! Anything else I can help with? When you're ready, the project form is the best next step.",
    actions: [PROJECT],
    followUps: ["pricing", "timeline"],
  },
  {
    id: "bye",
    keywords: { bye: 5, goodbye: 5, "see you": 4, later: 2 },
    answer: "Thanks for stopping by! Whenever you're ready, we'd love to hear about your project.",
    actions: [PROJECT],
  },
];

export const FALLBACK: Topic = {
  id: "fallback",
  keywords: {},
  answer:
    "I'm not sure I have a good answer for that one — I'm a simple assistant that knows about our services, pricing, timelines and process. For anything specific, send us a quick inquiry and a real person will reply.",
  actions: [PROJECT, { type: "email", label: "Email us" }],
  followUps: ["services", "pricing", "contact"],
};

export const GREETING_TEXT =
  "Hi! I'm the Kesarin Tech assistant. Ask me anything about what we build, pricing, timelines or how we work — or pick a question below.";

const STOP = new Set(["the", "a", "an", "is", "are", "do", "does", "you", "your", "i", "me", "my", "we", "to", "of", "for", "and", "or", "can", "in", "on", "it", "be", "with", "what", "how"]);

function stem(word: string) {
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (word.length > 5 && word.endsWith("ing")) return word.slice(0, -3);
  if (word.length > 4 && /(ss|x|z|ch|sh)es$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !word.endsWith("ss")) return word.slice(0, -1);
  return word;
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9₹\s]/g, " ").replace(/\s+/g, " ").trim();
}

/** Return the best-matching topic for a free-text question (or the fallback). */
export function matchTopic(question: string): Topic {
  const text = normalize(question);
  if (!text) return FALLBACK;
  const padded = ` ${text} `;
  const stems = new Set(text.split(" ").filter((w) => !STOP.has(w)).map(stem));

  let best: Topic = FALLBACK;
  let bestScore = 0;
  for (const topic of TOPICS) {
    let score = 0;
    // Each distinct word counts once ("website" and "websites" are the same hit)
    const wordHits = new Map<string, number>();
    for (const [term, weight] of Object.entries(topic.keywords)) {
      if (term.includes(" ")) {
        if (padded.includes(` ${term} `)) score += weight + 1;
      } else {
        const s = stem(term);
        if (stems.has(s)) wordHits.set(s, Math.max(wordHits.get(s) ?? 0, weight));
      }
    }
    for (const w of wordHits.values()) score += w;
    if (topic.priority && score >= 3) score += 6;
    if (score > bestScore) {
      best = topic;
      bestScore = score;
    }
  }
  return bestScore >= 2 ? best : FALLBACK;
}

export function topicById(id: TopicId): Topic {
  return TOPICS.find((t) => t.id === id) ?? FALLBACK;
}
