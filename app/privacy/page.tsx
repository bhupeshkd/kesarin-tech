import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Kesarin Tech",
  description:
    "How Kesarin Tech collects, uses and protects the information you share when you contact us or submit a project inquiry.",
  alternates: { canonical: "/privacy/" },
  robots: { index: true, follow: true },
};

// Fully static output — required for `output: "export"` (GitHub Pages).
export const dynamic = "force-static";

const SECTIONS = [
  {
    h: "Information we collect",
    p: "When you submit the project inquiry form or contact us, we collect the details you provide: your name, email address, phone number, company name, project type, estimated budget, and project description. This site also stores your light/dark theme preference in your browser's local storage.",
  },
  {
    h: "How we use it",
    p: "We use your information only to respond to your inquiry, discuss a possible project, prepare a proposal, and deliver contracted services. We do not sell or rent personal data to third parties.",
  },
  {
    h: "Storage & security",
    p: "Inquiry data is stored in access-controlled systems. Only team members working on your inquiry or project can access it.",
  },
  {
    h: "Your choices",
    p: `You can request access to, correction of, or deletion of your personal data at any time by emailing ${SITE.email}. We aim to respond within 30 days.`,
  },
  {
    h: "Cookies & local storage",
    p: "This site stores your theme preference in your browser's local storage. We do not use advertising cookies.",
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen">
      <header className="border-b border-line bg-canvas/80 backdrop-blur-xl">
        <div className="mx-auto flex h-[72px] max-w-4xl items-center justify-between px-5 sm:px-8">
          <Logo />
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-muted transition-colors hover:text-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Back to home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8 sm:py-20">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">Legal</p>
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink">Privacy Policy</h1>
        <p className="mt-3 text-sm text-muted">Last updated 2026</p>

        <div className="mt-10 space-y-8">
          {SECTIONS.map((s) => (
            <section key={s.h}>
              <h2 className="font-display text-xl font-bold text-ink">{s.h}</h2>
              <p className="mt-2 leading-relaxed text-muted">{s.p}</p>
            </section>
          ))}
        </div>

        <p className="mt-14 border-t border-line pt-6 text-sm text-muted">
          Questions about this policy? Email us at{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-ink hover:text-accent">
            {SITE.email}
          </a>
          .
        </p>
      </main>
    </div>
  );
}
