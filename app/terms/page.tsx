import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms & Conditions | Kesarin Tech",
  description: "The terms governing your use of the Kesarin Tech website and how project engagements are handled.",
  alternates: { canonical: "/terms/" },
  robots: { index: true, follow: true },
};

// Fully static output — required for `output: "export"` (GitHub Pages).
export const dynamic = "force-static";

const SECTIONS = [
  {
    h: "Use of this website",
    p: "Content on this website is provided for general information about Kesarin Tech and its services. You agree not to misuse the site or attempt to disrupt its operation.",
  },
  {
    h: "Project engagements",
    p: "All client work is governed by a separate written agreement or statement of work that defines scope, timeline, fees, and acceptance criteria. Estimates shared before that agreement are non-binding.",
  },
  {
    h: "Intellectual property",
    p: "Unless otherwise agreed in writing, clients receive full ownership of the custom code and deliverables created for them upon final payment. Third-party and open-source components remain under their respective licenses.",
  },
  {
    h: "Limitation of liability",
    p: "Kesarin Tech is not liable for indirect or consequential damages arising from use of this website. Liability for project work is defined in the applicable client agreement.",
  },
  {
    h: "Contact",
    p: `Questions about these terms can be sent to ${SITE.email}.`,
  },
];

export default function TermsPage() {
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
        <h1 className="mt-4 font-display text-4xl font-bold tracking-tight text-ink">Terms &amp; Conditions</h1>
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
          Questions about these terms? Email us at{" "}
          <a href={`mailto:${SITE.email}`} className="font-semibold text-ink hover:text-accent">
            {SITE.email}
          </a>
          .
        </p>
      </main>
    </div>
  );
}
