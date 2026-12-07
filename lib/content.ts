/** Single source of truth for site copy, links and form options. */

export const SITE = {
  name: "BhuvTek Technologies",
  email: "hello@bhuvtek.com",
  location: "India / Global Remote",
  whatsappUrl: "https://wa.me/?text=Hi%20BhuvTek%20Technologies%2C%20I%27d%20like%20to%20discuss%20a%20project.",
} as const;

export const NAV_LINKS = [
  { label: "Services", href: "#services" },
  { label: "Process", href: "#process" },
  { label: "Solutions", href: "#work" },
  { label: "Tech Stack", href: "#stack" },
  { label: "About", href: "#about" },
] as const;

export const HERO_COPY = {
  badge: "ENGINEERING-FIRST SOFTWARE & AI STUDIO",
  headlineA: "Engineering Intelligent Software",
  headlineB: "& AI Automations",
  headlineC: "That Scale Your Business.",
  subheadline:
    "BhuvTek Technologies designs custom AI agents, automated CRM pipelines, and high-performance web applications built for speed, reliability, and measurable growth.",
} as const;

export const SERVICES_INTRO = {
  heading: "What We Build",
  subtext:
    "End-to-end digital infrastructure tailored to eliminate manual bottlenecks and accelerate revenue.",
} as const;

export const PROCESS_STEPS = [
  {
    number: "01",
    title: "Discover & Audit",
    description:
      "Map operational bottlenecks, define technical scope, and identify high-ROI automation opportunities.",
  },
  {
    number: "02",
    title: "System Architecture",
    description:
      "Design clean UI wireframes, database schemas, and integration blueprints before writing production code.",
  },
  {
    number: "03",
    title: "Agile Build & AI Training",
    description:
      "Develop full-stack modules and train custom AI workflows with rigorous testing and transparent milestone demos.",
  },
  {
    number: "04",
    title: "Deploy & Scale",
    description:
      "Launch on high-speed cloud infrastructure with analytics, documentation, and ongoing optimization.",
  },
] as const;

export interface CaseStudy {
  title: string;
  tags: string[];
  problem: string;
  architecture: string;
  outcome: string;
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    title: "AI Consultation & CRM Tracker",
    tags: ["Next.js", "Supabase", "AI Coach"],
    problem:
      "Manual client intake and scattered follow-ups were eating hours of admin time every day, with leads slipping through the cracks.",
    architecture:
      "Automated patient/client intake, a real-time status tracking dashboard, and webhook-driven CRM follow-ups — engineered end to end on Next.js and Supabase.",
    outcome: "Cut manual admin time by 70% while keeping every client journey tracked in real time.",
  },
  {
    title: "B2B Wholesale & Digital Showroom Platform",
    tags: ["Full-Stack Web", "Lead Qualification Bot"],
    problem:
      "Wholesale buyers needed to browse a catalog and get qualified quotes instantly — not wait on manual email threads during business hours.",
    architecture:
      "An interactive catalog storefront paired with an automated inquiry-routing bot that captures, qualifies, and routes wholesale buyers around the clock.",
    outcome: "Qualified buyer inquiries around the clock, with instant routing to the right sales owner.",
  },
  {
    title: "Multi-Agent Operations Dashboard",
    tags: ["Python", "FastAPI", "LLM Workflows"],
    problem:
      "Lead scoring, notifications, and reporting were fragmented across tools, so operations had no single real-time view of the pipeline.",
    architecture:
      "A centralized control panel orchestrating automated lead scoring, email/WhatsApp notifications, and real-time analytics over Python and FastAPI services.",
    outcome: "One live command center for scoring, outreach, and analytics — no manual coordination overhead.",
  },
];

export const TECH_STACK = [
  "Python",
  "Next.js",
  "TypeScript",
  "FastAPI",
  "Django",
  "Supabase",
  "PostgreSQL",
  "OpenAI / LLMs",
  "GoHighLevel",
  "Docker",
  "Vercel",
] as const;

export const SERVICE_OPTIONS = [
  "AI Agents & CRM Automation",
  "Full-Stack Web / SaaS App",
  "Business Website / Showroom",
  "Custom API / Integration",
  "Custom Solution (Tell Us Your Requirement)",
] as const;

export const BUDGET_OPTIONS = ["< $1,000", "$1,000 – $3,000", "$3,000 – $7,500", "$7,500+"] as const;

export const ASSISTANT_GREETING =
  "Hi! I'm the BhuvTek AI Assistant. Ask me about our services, how AI automations work, or jump straight to a project inquiry.";

export const ASSISTANT_PROMPTS = [
  {
    chip: "What services do you offer?",
    answer:
      "There's no fixed menu — we build around your exact requirement. Our most requested work is AI agents & workflow automation (chat/voice bots, GoHighLevel CRM journeys), full-stack web & SaaS apps, high-converting business websites, and cloud/database/API integrations, but if it can be engineered, we can build it. Tell me what you need and I'll map out the approach.",
  },
  {
    chip: "How do AI automations work?",
    answer:
      "We map your manual process, then wire an AI agent or automated pipeline into your CRM and tools — qualifying leads, sending follow-ups, and updating records 24/7. You approve the blueprint first, we demo every milestone, and you keep full ownership of the system.",
  },
  {
    chip: "Estimate my project timeline",
    answer:
      "Most automation builds ship in 2–4 weeks; full web platforms typically run 4–8 weeks depending on scope. Share a few details in the discovery form and we'll reply within 24 hours with an actionable roadmap and timeline.",
  },
] as const;
