/**
 * Coded product mockups: illustrative UI visuals drawn with HTML/SVG + Tailwind.
 * Zero image downloads, crisp at any DPI, and theme-aware via design tokens.
 * They depict the *kind* of system built, not real client screenshots, and every
 * project mockup carries a visible "Illustrative · sample data" tag.
 */

import {
  BarChart3,
  Bot,
  Check,
  CreditCard,
  Inbox,
  Mail,
  MessageCircle,
  MessageSquare,
  Search,
  ShoppingCart,
  Table2,
  User,
  Users,
  Workflow,
} from "lucide-react";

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

/* Service visuals (Services section — illustrative, sample content) */
function ServiceFrame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line bg-canvas" aria-hidden="true">
      <WindowChrome label={label} note="Illustrative · sample data" />
      {children}
    </div>
  );
}

/** 01 — Business website: responsive browser + phone preview. */
export function BusinessWebsiteVisual() {
  return (
    <ServiceFrame label="yourbusiness.com">
      <div className="relative bg-surface px-3 py-3">
        <div className="overflow-hidden rounded-lg border border-line bg-canvas">
          <div className="flex items-center gap-1.5 border-b border-line px-2.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-line" />
            <span className="h-1.5 w-1.5 rounded-full bg-line" />
            <span className="h-1.5 w-1.5 rounded-full bg-line" />
            <span className="ml-2 hidden items-center gap-1 truncate rounded bg-surface px-1.5 py-0.5 font-mono text-[7px] text-muted sm:flex"><Search className="h-2 w-2" /> yourbusiness.com</span>
          </div>
          <div className="px-3 py-2.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-accent" /><span className="font-display text-[9px] font-bold text-ink">Your Business</span></span>
              <span className="hidden gap-1.5 font-mono text-[7px] text-muted sm:flex"><span>Services</span><span>About</span><span>Contact</span></span>
            </div>
            <p className="mt-2 max-w-[80%] font-display text-[13px] font-bold leading-tight text-ink">Quality service, reliably delivered</p>
            <div className="mt-1.5 flex gap-1.5">
              <span className="rounded-md bg-accent px-2 py-1 text-[7.5px] font-semibold text-white">Get a quote</span>
              <span className="rounded-md border border-line px-2 py-1 text-[7.5px] font-semibold text-ink">Our services</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-md border border-line bg-surface p-1.5">
                  <span className="block h-4 rounded-sm bg-sky/30" />
                  <span className="mt-1 block h-1 w-3/4 rounded-full bg-line" />
                  <span className="mt-0.5 block h-1 w-1/2 rounded-full bg-line" />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="absolute -bottom-1 right-3 hidden w-[62px] overflow-hidden rounded-lg border border-line bg-canvas shadow-lg sm:block">
          <div className="border-b border-line px-1.5 py-1"><span className="block h-1 w-6 rounded-full bg-line" /></div>
          <div className="space-y-1 p-1.5">
            <span className="block h-2 w-4/5 rounded-full bg-ink/70" />
            <span className="block h-1 w-full rounded-full bg-line" />
            <span className="block h-1 w-2/3 rounded-full bg-line" />
            <span className="mt-1 block w-3/5 rounded bg-accent py-0.5 text-center text-[5.5px] font-semibold leading-none text-white">Get a quote</span>
          </div>
        </div>
      </div>
    </ServiceFrame>
  );
}

/** 02 — Admin panel: sidebar navigation, user table, controls. */
export function AdminPanelVisual() {
  const rows = [
    { name: "Sample user A", role: "Admin", status: "Active", c: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
    { name: "Sample user B", role: "Editor", status: "Active", c: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
    { name: "Sample user C", role: "Viewer", status: "Invited", c: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  ];
  return (
    <ServiceFrame label="admin / manage">
      <div className="flex gap-2.5 bg-surface p-3">
        <div className="flex w-24 shrink-0 flex-col gap-1 rounded-md border border-line bg-canvas p-2">
          <span className="flex items-center gap-1.5 px-1 pb-1.5 font-display text-[8.5px] font-bold text-ink"><span className="h-2.5 w-2.5 rounded-sm bg-accent" /> Console</span>
          {[
            { label: "Overview", active: true },
            { label: "Users", active: false },
            { label: "Content", active: false },
            { label: "Orders", active: false },
            { label: "Reports", active: false },
          ].map((n) => (
            <span key={n.label} className={`rounded px-1.5 py-1 text-[8px] font-medium ${n.active ? "bg-brand-soft text-brand" : "text-muted"}`}>{n.label}</span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between">
            <span className="font-display text-[10px] font-bold text-ink">Users &amp; roles</span>
            <span className="rounded bg-accent px-1.5 py-0.5 text-[7px] font-semibold text-white">+ Add user</span>
          </div>
          <div className="mt-2 overflow-hidden rounded-md border border-line bg-canvas">
            {rows.map((r) => (
              <div key={r.name} className="flex items-center gap-2 border-b border-line px-2 py-1.5 last:border-0">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand-soft"><User className="h-2.5 w-2.5 text-brand" /></span>
                <span className="min-w-0 flex-1 truncate text-[8px] font-medium text-ink">{r.name}</span>
                <span className="hidden text-[7.5px] text-muted sm:block">{r.role}</span>
                <span className={`rounded px-1 py-px text-[7px] font-semibold ${r.c}`}>{r.status}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5">
            {[
              { k: "Content", v: "Managed" },
              { k: "Data", v: "Organised" },
              { k: "Reports", v: "Exportable" },
            ].map((t) => (
              <div key={t.k} className="rounded-md border border-line bg-canvas px-2 py-1.5">
                <p className="text-[7.5px] text-muted">{t.k}</p>
                <p className="text-[8.5px] font-bold text-ink">{t.v}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ServiceFrame>
  );
}

/** 03 — E-commerce: product grid with cart and checkout. */
export function StorefrontVisual() {
  const products = [
    { name: "Sample product A", price: "₹999" },
    { name: "Sample product B", price: "₹1,499" },
    { name: "Sample product C", price: "₹749" },
  ];
  return (
    <ServiceFrame label="store / shop">
      <div className="bg-surface p-3">
        <div className="flex items-center justify-between">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-sm bg-accent" /><span className="font-display text-[9px] font-bold text-ink">Your Store</span></span>
          <span className="flex items-center gap-1 rounded-md border border-line bg-canvas px-1.5 py-0.5"><ShoppingCart className="h-2.5 w-2.5 text-brand" /><span className="text-[7.5px] font-semibold text-ink">2 items</span></span>
        </div>
        <div className="mt-2.5 grid grid-cols-3 gap-1.5">
          {products.map((p) => (
            <div key={p.name} className="overflow-hidden rounded-md border border-line bg-canvas">
              <span className="block h-8 bg-gradient-to-br from-sky/25 to-accent/20" />
              <div className="p-1.5">
                <p className="truncate text-[7.5px] font-semibold text-ink">{p.name}</p>
                <p className="mt-0.5 text-[8px] font-bold text-brand">{p.price}</p>
                <span className="mt-1 block rounded bg-brand-soft py-0.5 text-center text-[6.5px] font-semibold text-brand">Add to cart</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-1 rounded-md border border-line bg-canvas px-2 py-1.5">
          <span className="flex items-center gap-1.5 text-[8px] font-medium text-ink"><CreditCard className="h-3 w-3 text-brand" /> Secure checkout · Cards &amp; UPI</span>
          <span className="flex items-center gap-1 text-[8px] font-semibold text-emerald-600 dark:text-emerald-400"><Check className="h-3 w-3" /> Order #Sample-1042</span>
        </div>
      </div>
    </ServiceFrame>
  );
}


/** 04 — Internal dashboard: analytics, metrics, records. */
export function InternalDashboardVisual() {
  const bars = [34, 48, 42, 60, 52, 71, 84];
  const records = [
    { label: "Sample order", status: "In progress", c: "bg-sky/15 text-sky" },
    { label: "Sample task", status: "Completed", c: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" },
  ];
  return (
    <ServiceFrame label="operations / overview">
      <div className="space-y-2 bg-surface p-3">
        <div className="grid grid-cols-3 gap-1.5">
          {[
            { k: "Sales overview", v: "Tracked" },
            { k: "Team records", v: "Organised" },
            { k: "Stock levels", v: "Monitored" },
          ].map((t) => (
            <div key={t.k} className="rounded-md border border-line bg-canvas px-2 py-1.5">
              <p className="truncate text-[7.5px] text-muted">{t.k}</p>
              <p className="text-[9px] font-bold text-ink">{t.v}</p>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-[1.4fr_1fr] gap-1.5">
          <div className="rounded-md border border-line bg-canvas p-2">
            <p className="flex items-center gap-1 text-[7.5px] font-semibold text-muted"><BarChart3 className="h-2.5 w-2.5 text-brand" /> Performance trend</p>
            <div className="mt-1.5 flex h-12 items-end gap-1">
              {bars.map((h, i) => (
                <span key={i} className={`flex-1 rounded-t-sm ${i === bars.length - 1 ? "bg-accent" : "bg-sky/70"}`} style={{ height: `${h}%` }} />
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-1.5 rounded-md border border-line bg-canvas p-2">
            <p className="flex items-center gap-1 text-[7.5px] font-semibold text-muted"><Users className="h-2.5 w-2.5 text-brand" /> Recent records</p>
            {records.map((r) => (
              <div key={r.label} className="flex items-center justify-between gap-1">
                <span className="truncate text-[8px] font-medium text-ink">{r.label}</span>
                <span className={`shrink-0 rounded px-1 py-px text-[6.5px] font-semibold ${r.c}`}>{r.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </ServiceFrame>
  );
}

/** 05 — Automation & AI: enquiry → CRM → AI assistant → WhatsApp / email. */
export function AutomationFlowVisual() {
  const steps = [
    { icon: Inbox, label: "Website enquiry" },
    { icon: Users, label: "CRM lead created" },
    { icon: Bot, label: "AI assistant replies" },
    { icon: MessageCircle, label: "WhatsApp follow-up" },
    { icon: Mail, label: "Team notified" },
  ];
  return (
    <ServiceFrame label="automation / enquiry-flow">
      <div className="bg-surface p-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {steps.map((s, i) => (
            <span key={s.label} className="flex items-center gap-1.5">
              <span className="flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2 py-1.5">
                <s.icon className={`h-3 w-3 ${i === 2 ? "text-accent" : "text-brand"}`} />
                <span className="text-[8px] font-semibold text-ink">{s.label}</span>
              </span>
              {i < steps.length - 1 && <span className="h-px w-3 shrink-0 bg-gradient-to-r from-brand/50 to-accent/70" />}
            </span>
          ))}
        </div>
        <div className="mt-2.5 flex items-start gap-2 rounded-lg border border-line bg-canvas p-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-accent text-white"><Bot className="h-3 w-3" /></span>
          <p className="text-[8.5px] leading-snug text-ink">
            <span className="font-semibold">AI assistant:</span> &ldquo;Thanks for your enquiry — we&apos;ve received your details and will get back to you shortly.&rdquo;
          </p>
        </div>
      </div>
    </ServiceFrame>
  );
}


