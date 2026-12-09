/**
 * Coded product mockups: illustrative UI visuals drawn with HTML/SVG + Tailwind.
 * Zero image downloads, crisp at any DPI, and theme-aware via design tokens.
 * They depict the *kind* of system built, not real client screenshots, and every
 * project mockup carries a visible "Illustrative · sample data" tag.
 */

import { Bot, Inbox, Mail, MessageSquare, Table2, User, Workflow } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Shared window chrome                                                */
/* ------------------------------------------------------------------ */

function WindowChrome({ label, note, className = "" }: { label?: string; note?: string; className?: string }) {
  return (
    <div className={`flex min-w-0 items-center gap-1.5 border-b border-line px-3 py-2 ${className}`}>
      <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
      <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
      <span className="h-2 w-2 rounded-full bg-[#28c840]" />
      {label && (
        <span className="ml-2 min-w-0 truncate rounded bg-surface px-2 py-0.5 font-mono text-[9px] text-muted">{label}</span>
      )}
      {note && <SampleTag text={note} />}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared "illustrative" marker                                        */
/* ------------------------------------------------------------------ */

/** Title-bar tag so a mockup is never mistaken for a live system or real client data. */
function SampleTag({ text }: { text: string }) {
  return (
    <span className="ml-auto shrink-0 rounded border border-line bg-canvas px-1.5 py-0.5 font-mono text-[7.5px] font-semibold uppercase tracking-wider text-muted">
      {text}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Project 1: website admin dashboard (inquiry pipeline)               */
/* ------------------------------------------------------------------ */

const BARS = [38, 52, 44, 66, 58, 74, 88];

export function CrmDashboardMockup() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
      <WindowChrome label="admin / inquiries" note="Illustrative · sample data" />
      <div className="flex flex-1 gap-2.5 p-3">
        {/* sidebar */}
        <div className="flex w-6 flex-col items-center gap-2 rounded-md bg-surface py-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-2 w-2 rounded-sm bg-line" />
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {/* feature tiles: what the screen does, not performance figures */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "Inquiries", v: "Inbox" },
              { k: "Pipeline", v: "Stages" },
              { k: "Content", v: "Editor" },
            ].map((t) => (
              <div key={t.k} className="rounded-md border border-line bg-surface px-2 py-1.5">
                <p className="truncate text-[8px] text-muted">{t.k}</p>
                <p className="font-display text-[13px] font-bold leading-tight text-ink">{t.v}</p>
              </div>
            ))}
          </div>
          {/* chart + pipeline */}
          <div className="grid flex-1 grid-cols-[1.3fr_1fr] gap-1.5">
            <div className="flex items-end gap-1 rounded-md border border-line bg-surface px-2 pb-1.5 pt-3">
              {BARS.map((h, i) => (
                <span
                  key={i}
                  className={`flex-1 rounded-t-sm ${i === BARS.length - 1 ? "bg-accent" : "bg-sky/70"}`}
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
            <div className="flex flex-col gap-1 rounded-md border border-line bg-surface p-1.5">
              {[
                { n: "Sample lead A", s: "New", c: "bg-sky/15 text-sky" },
                { n: "Sample lead B", s: "Review", c: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
                { n: "Sample lead C", s: "Replied", c: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
              ].map((r) => (
                <div key={r.n} className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 truncate text-[8px] text-ink">
                    <User className="h-2.5 w-2.5 text-muted" />
                    {r.n}
                  </span>
                  <span className={`rounded px-1 py-px text-[7px] font-semibold ${r.c}`}>{r.s}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Project 2: AI business assistant (the assistant on this site)       */
/* ------------------------------------------------------------------ */

export function AssistantMockup() {
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
      <div className="flex items-center gap-2 border-b border-line px-3 py-2">
        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
          <Bot className="h-3 w-3" />
        </span>
        <span className="text-[9px] font-bold text-ink">Business Assistant</span>
        <SampleTag text="Illustrative · sample chat" />
      </div>
      <div className="flex flex-1 flex-col gap-1.5 px-3 py-2.5">
        <p className="max-w-[80%] rounded-lg rounded-tl-none bg-surface px-2 py-1.5 text-[8.5px] leading-snug text-ink">
          Hi! Ask me about services, pricing or timelines.
        </p>
        <p className="ml-auto max-w-[72%] rounded-lg rounded-tr-none bg-sky/15 px-2 py-1.5 text-[8.5px] leading-snug text-ink">
          How long does a website take?
        </p>
        <p className="max-w-[85%] rounded-lg rounded-tl-none bg-surface px-2 py-1.5 text-[8.5px] leading-snug text-ink">
          It depends on scope. After a short discovery chat we share an honest timeline.
        </p>
        <div className="mt-auto flex flex-wrap gap-1">
          {["Pricing", "Our process"].map((c) => (
            <span key={c} className="rounded-full border border-line px-1.5 py-0.5 text-[7.5px] font-semibold text-muted">
              {c}
            </span>
          ))}
          <span className="flex items-center gap-1 rounded-full bg-accent-soft px-1.5 py-0.5 text-[7.5px] font-semibold text-accent">
            <MessageSquare className="h-2.5 w-2.5" /> Talk to a person
          </span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Project 3: workflow automation experiment                           */
/* ------------------------------------------------------------------ */

export function OpsConsoleMockup() {
  const agents = [
    { x: 58, y: 28, label: "Capture form", icon: Inbox },
    { x: 242, y: 28, label: "Notify team", icon: Mail },
    { x: 228, y: 122, label: "Update sheet", icon: Table2 },
  ];
  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
      <WindowChrome label="automation / example" note="Illustrative · example flow" />
      <div className="relative flex-1">
        <svg viewBox="0 0 300 150" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {agents.map((a) => (
            <line
              key={a.label}
              x1="150"
              y1="72"
              x2={a.x}
              y2={a.y}
              className="stroke-sky"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          ))}
        </svg>

        {/* trigger / router */}
        <div className="absolute left-1/2 top-[48%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-lg shadow-orange-500/30">
            <Workflow className="h-4.5 w-4.5" />
          </span>
          <span className="mt-1 rounded bg-surface px-1.5 py-px text-[8px] font-bold text-ink">Webhook router</span>
        </div>

        {agents.map((a) => (
          <div
            key={a.label}
            className="absolute flex -translate-x-1/2 -translate-y-1/2 items-center gap-1 rounded-md border border-line bg-canvas px-1.5 py-1 shadow-sm"
            style={{ left: `${(a.x / 300) * 100}%`, top: `${(a.y / 150) * 100}%` }}
          >
            <a.icon className="h-2.5 w-2.5 text-sky" />
            <span className="text-[8px] font-semibold text-ink">{a.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Service card visuals                                                */
/* ------------------------------------------------------------------ */

export function CodeWindowVisual() {
  const lines: { indent: number; parts: [string, string][] }[] = [
    { indent: 0, parts: [["text-violet-500 dark:text-violet-400", "@app.post"], ["text-ink", "("], ["text-emerald-600 dark:text-emerald-400", '"/leads"'], ["text-ink", ")"]] },
    { indent: 0, parts: [["text-violet-500 dark:text-violet-400", "async def "], ["text-sky", "create_lead"], ["text-ink", "(lead: Lead):"]] },
    { indent: 1, parts: [["text-ink", "score = "], ["text-violet-500 dark:text-violet-400", "await "], ["text-sky", "ai.score"], ["text-ink", "(lead)"]] },
    { indent: 1, parts: [["text-violet-500 dark:text-violet-400", "await "], ["text-sky", "crm.sync"], ["text-ink", "(lead, score)"]] },
    { indent: 1, parts: [["text-violet-500 dark:text-violet-400", "return "], ["text-ink", "{"], ["text-emerald-600 dark:text-emerald-400", '"ok"'], ["text-ink", ": "], ["text-accent", "True"], ["text-ink", "}"]] },
  ];
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface" aria-hidden="true">
      <WindowChrome label="api/main.py" />
      <div className="space-y-1 px-3 py-2.5 font-mono text-[10.5px] leading-snug">
        {lines.map((l, i) => (
          <p key={i} className="whitespace-nowrap" style={{ paddingLeft: l.indent * 14 }}>
            <span className="mr-2 inline-block w-3 select-none text-right text-muted/50">{i + 1}</span>
            {l.parts.map(([c, t], j) => (
              <span key={j} className={c}>{t}</span>
            ))}
            {i === lines.length - 1 && <span className="mock-caret ml-0.5 inline-block h-3 w-[2px] translate-y-0.5 bg-accent" />}
          </p>
        ))}
      </div>
    </div>
  );
}
