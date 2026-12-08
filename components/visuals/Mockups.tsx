/**
 * Coded product mockups: illustrative UI visuals drawn with HTML/SVG + Tailwind.
 * Zero image downloads, crisp at any DPI, and theme-aware via design tokens.
 * They depict the *kind* of system built, not real client screenshots.
 */

import { Bot, CheckCircle2, Mail, MessageCircle, Search, ShoppingBag, Sparkles, Star, User } from "lucide-react";

/* ------------------------------------------------------------------ */
/* Shared window chrome                                                */
/* ------------------------------------------------------------------ */

function WindowChrome({ label, className = "" }: { label?: string; className?: string }) {
  return (
    <div className={`flex items-center gap-1.5 border-b border-line px-3 py-2 ${className}`}>
      <span className="h-2 w-2 rounded-full bg-[#ff5f57]" />
      <span className="h-2 w-2 rounded-full bg-[#febc2e]" />
      <span className="h-2 w-2 rounded-full bg-[#28c840]" />
      {label && (
        <span className="ml-2 truncate rounded bg-surface px-2 py-0.5 font-mono text-[9px] text-muted">{label}</span>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Case 1: AI consultation & CRM tracker dashboard                     */
/* ------------------------------------------------------------------ */

const BARS = [38, 52, 44, 66, 58, 74, 88];

export function CrmDashboardMockup() {
  return (
    <div className="mock-float flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
      <WindowChrome label="app.client-tracker.io/dashboard" />
      <div className="flex flex-1 gap-2.5 p-3">
        {/* sidebar */}
        <div className="flex w-6 flex-col items-center gap-2 rounded-md bg-surface py-2">
          <span className="h-2.5 w-2.5 rounded-sm bg-accent" />
          {[0, 1, 2, 3].map((i) => (
            <span key={i} className="h-2 w-2 rounded-sm bg-line" />
          ))}
        </div>
        <div className="flex flex-1 flex-col gap-2">
          {/* KPIs */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { k: "New inquiries", v: "Inbox" },
              { k: "Follow-ups", v: "Auto-draft" },
              { k: "Status tracking", v: "Live", hot: true },
            ].map((t) => (
              <div key={t.k} className="rounded-md border border-line bg-surface px-2 py-1.5">
                <p className="truncate text-[8px] text-muted">{t.k}</p>
                <p className={`font-display text-[13px] font-bold leading-tight ${t.hot ? "text-accent" : "text-ink"}`}>{t.v}</p>
              </div>
            ))}
          </div>
          {/* chart + status */}
          <div className="grid flex-1 grid-cols-[1.3fr_1fr] gap-1.5">
            <div className="flex items-end gap-1 rounded-md border border-line bg-surface px-2 pb-1.5 pt-3">
              {BARS.map((h, i) => (
                <span
                  key={i}
                  className={`mock-bar flex-1 rounded-t-sm ${i === BARS.length - 1 ? "bg-accent" : "bg-sky/70"}`}
                  style={{ height: `${h}%`, animationDelay: `${i * 80}ms` }}
                />
              ))}
            </div>
            <div className="flex flex-col gap-1 rounded-md border border-line bg-surface p-1.5">
              {[
                { n: "A. Sharma", s: "New", c: "bg-sky/15 text-sky" },
                { n: "R. Iyer", s: "Review", c: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
                { n: "M. Khan", s: "Booked", c: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
              ].map((r) => (
                <div key={r.n} className="flex items-center justify-between gap-1">
                  <span className="flex items-center gap-1 truncate text-[8px] text-ink">
                    <User className="h-2.5 w-2.5 text-muted" />
                    {r.n}
                  </span>
                  <span className={`rounded px-1 py-px text-[7px] font-semibold ${r.c}`}>{r.s}</span>
                </div>
              ))}
              <div className="mt-auto flex items-center gap-1 rounded bg-accent-soft px-1.5 py-1 text-[7px] font-semibold text-accent">
                <Sparkles className="h-2.5 w-2.5" /> AI drafts replies for review
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Case 2: B2B wholesale showroom + qualification bot                  */
/* ------------------------------------------------------------------ */

const PRODUCTS = [
  "from-orange-300 to-rose-300",
  "from-sky-300 to-indigo-300",
  "from-emerald-300 to-teal-300",
  "from-amber-200 to-orange-300",
  "from-violet-300 to-fuchsia-300",
  "from-cyan-200 to-sky-300",
];

export function ShowroomMockup() {
  return (
    <div className="relative h-full w-full">
      <div className="flex h-full w-[86%] flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
        <WindowChrome label="showroom.wholesale.com" />
        <div className="flex items-center gap-1.5 px-3 pt-2">
          <div className="flex flex-1 items-center gap-1 rounded-md border border-line bg-surface px-1.5 py-1">
            <Search className="h-2.5 w-2.5 text-muted" />
            <span className="h-1 w-12 rounded bg-line" />
          </div>
          <ShoppingBag className="h-3 w-3 text-muted" />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-1.5 p-3">
          {PRODUCTS.map((g, i) => (
            <div key={i} className="flex flex-col overflow-hidden rounded-md border border-line bg-surface">
              <div className={`flex-1 bg-gradient-to-br ${g} opacity-80`} />
              <div className="space-y-0.5 px-1 py-1">
                <span className="block h-1 w-3/4 rounded bg-line" />
                <span className="block h-1 w-1/3 rounded bg-accent/60" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* floating qualification bot */}
      <div className="mock-float-delayed absolute bottom-1 right-0 w-[52%] rounded-xl border border-line bg-canvas p-2 shadow-2xl shadow-black/20">
        <div className="mb-1.5 flex items-center gap-1.5">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-accent text-white">
            <Bot className="h-2.5 w-2.5" />
          </span>
          <span className="text-[8px] font-bold text-ink">Inquiry Bot</span>
          <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-500" />
        </div>
        <p className="rounded-md rounded-tl-none bg-surface px-1.5 py-1 text-[8px] leading-snug text-ink">
          Ordering for retail or wholesale? What monthly volume?
        </p>
        <p className="ml-auto mt-1 w-fit rounded-md rounded-tr-none bg-sky/15 px-1.5 py-1 text-[8px] text-ink">500+ units</p>
        <div className="mt-1.5 flex items-center gap-1 text-[8px] font-semibold text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 className="h-2.5 w-2.5" /> Qualified · routed to sales
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Case 3: Multi-agent operations console                              */
/* ------------------------------------------------------------------ */

export function OpsConsoleMockup() {
  const agents = [
    { x: 58, y: 28, label: "Lead Scoring", icon: Star },
    { x: 242, y: 28, label: "WhatsApp", icon: MessageCircle },
    { x: 228, y: 122, label: "Email", icon: Mail },
  ];
  return (
    <div className="mock-float flex h-full w-full flex-col overflow-hidden rounded-xl border border-line bg-canvas shadow-2xl shadow-black/10">
      <WindowChrome label="ops.console / agents" />
      <div className="relative flex-1">
        <svg viewBox="0 0 300 150" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          {agents.map((a) => (
            <line
              key={a.label}
              x1="150"
              y1="72"
              x2={a.x}
              y2={a.y}
              className="mock-dash stroke-sky"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
          ))}
          {/* sparkline */}
          <polyline
            points="10,140 40,132 70,136 100,124 130,128 160,114 190,118 220,104 250,108 290,92"
            fill="none"
            className="stroke-accent"
            strokeWidth="1.5"
            opacity="0.5"
          />
        </svg>

        {/* orchestrator */}
        <div className="absolute left-1/2 top-[48%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center">
          <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-accent text-white shadow-lg shadow-orange-500/40">
            <span className="absolute inset-0 animate-ping rounded-xl bg-accent/40" />
            <Bot className="relative h-4.5 w-4.5" />
          </span>
          <span className="mt-1 rounded bg-surface px-1.5 py-px text-[8px] font-bold text-ink">Orchestrator</span>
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

        <div className="absolute bottom-2 left-2 rounded border border-line bg-canvas/90 px-1.5 py-1 font-mono text-[7px] leading-tight text-muted">
          <p><span className="text-emerald-500">●</span> agents connected</p>
          <p>example workflow</p>
        </div>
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

function ScoreRing({ value, label }: { value: number; label: string }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex flex-col items-center gap-1">
      <svg viewBox="0 0 40 40" className="h-11 w-11">
        <circle cx="20" cy="20" r={r} fill="none" strokeWidth="3.5" className="stroke-emerald-500/15" />
        <circle
          cx="20"
          cy="20"
          r={r}
          fill="none"
          strokeWidth="3.5"
          strokeLinecap="round"
          className="stroke-emerald-500"
          transform="rotate(-90 20 20)"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
        />
        <text x="20" y="24" textAnchor="middle" className="fill-emerald-600 text-[11px] font-bold dark:fill-emerald-400">
          {value}
        </text>
      </svg>
      <span className="text-[9px] font-medium text-muted">{label}</span>
    </div>
  );
}

export function BrowserScoreVisual() {
  return (
    <div className="mt-6 overflow-hidden rounded-xl border border-line bg-surface" aria-hidden="true">
      <WindowChrome label="yourbrand.com — example targets" />
      <div className="flex items-center justify-around px-2 py-3">
        <ScoreRing value={90} label="Performance" />
        <ScoreRing value={95} label="SEO" />
        <ScoreRing value={95} label="Accessibility" />
      </div>
      <p className="border-t border-line px-3 py-1.5 text-center font-mono text-[8px] text-muted">
        Illustrative targets — not measured results
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* About: deploy terminal                                              */
/* ------------------------------------------------------------------ */

export function DeployTerminal() {
  const rows: [string, string][] = [
    ["text-muted", "$ git push origin main"],
    ["text-sky", "› Running tests ............ passed"],
    ["text-sky", "› Type-check & lint ............ clean"],
    ["text-sky", "› Building ..................... succeeded"],
    ["text-emerald-600 dark:text-emerald-400", "✓ Deployed to production"],
  ];
  return (
    <div className="mt-8 overflow-hidden rounded-xl border border-line bg-canvas shadow-card" aria-hidden="true">
      <WindowChrome label="kesarin — deploy" />
      <div className="space-y-1.5 px-4 py-3.5 font-mono text-[11.5px]">
        {rows.map(([c, t], i) => (
          <p key={i} className={`mock-line ${c}`} style={{ animationDelay: `${i * 450}ms` }}>
            {t}
          </p>
        ))}
        <p className="mock-line flex items-center text-muted" style={{ animationDelay: `${rows.length * 450}ms` }}>
          $ <span className="mock-caret ml-1 inline-block h-3.5 w-[7px] bg-accent" />
        </p>
      </div>
    </div>
  );
}
