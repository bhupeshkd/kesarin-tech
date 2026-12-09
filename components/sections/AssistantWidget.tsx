"use client";

/**
 * Floating bottom-right "Kesarin Tech Assistant" — a lead qualifier, not a FAQ bot.
 *
 * Stage 0 pre-chat contact form (name required, phone optional, consent required)
 * → greeting + six starting options → one-question-at-a-time discovery (max 6)
 * → recommendation with version-one scope → staged lead capture → brief review →
 * submit on explicit confirmation via the existing leads persistence path.
 * Rules/copy live in lib/assistant-flow.ts; answers stay deterministic and honest.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Loader2, Mail, MessageCircle, Minimize2, RotateCcw, Send, X } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { openProjectModal } from "@/components/ProjectModal";
import {
  CONSENT_TEXT,
  INSUFFICIENT_INFO_TEXT,
  OFFERINGS,
  PAST_WORK_TEXT,
  PRICING_TEXT,
  STARTER_OPTIONS,
  buildBriefText,
  classifyOffering,
  detectSensitive,
  discoveryQuestions,
  extractContact,
  isValidEmail,
  isValidPhone,
  maskPhone,
  scoreLead,
  type DiscoveryKey,
  type OfferingId,
} from "@/lib/assistant-flow";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { whatsappUrl } from "@/lib/site-helpers";

interface Message {
  id: number;
  role: "assistant" | "user";
  text: string;
}

type Phase =
  | "prechat"
  | "intent"
  | "discovery"
  | "recommendation"
  | "capture"
  | "brief"
  | "done";

type CaptureKey = "phone" | "email" | "method" | "time" | "company" | "budget" | "timeline";

interface FlowState {
  phase: Phase;
  name: string;
  phone?: string;
  email?: string;
  phoneSkipped: boolean;
  contactDeclined: boolean;
  offering: OfferingId | null;
  goalProblem?: string;
  answers: Partial<Record<DiscoveryKey, string>>;
  discoveryIndex: number;
  acceptedOffering: boolean;
  preferredMethod?: string;
  bestTime?: string;
  company?: string;
  budget?: string;
  timeline?: string;
  requestedDirectContact?: boolean;
  emailDeclined: boolean;
  notes?: string;
  submitted: boolean;
}

const INITIAL_STATE: FlowState = {
  phase: "prechat",
  name: "",
  phoneSkipped: false,
  contactDeclined: false,
  offering: null,
  answers: {},
  discoveryIndex: 0,
  acceptedOffering: false,
  emailDeclined: false,
  submitted: false,
};

const STORAGE_KEY = "kesarintech-assistant-flow-v2";
const MAX_INPUT = 500;
const CONFIRM_YES = /^(yes|yeah|yep|sure|go ahead|send|confirm|correct|ok|okay|please send|yes please)\b/i;
const CONFIRM_NO = /^(no|nope|not yet|wait|edit|change|hold on)\b/i;
const PROBLEM_PROMPT = "Describe the problem in one sentence and I will suggest the right fit.";

type Props = { contactEmail: string; whatsappNumber?: string };

export default function AssistantWidget({ contactEmail, whatsappNumber = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [flow, setFlow] = useState<FlowState>(INITIAL_STATE);
  const [restored, setRestored] = useState(false);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [preName, setPreName] = useState("");
  const [prePhone, setPrePhone] = useState("");
  const [preEmail, setPreEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [preError, setPreError] = useState("");
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const flowRef = useRef(flow);
  flowRef.current = flow;

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { messages?: Message[]; flow?: FlowState } | null;
        if (Array.isArray(saved?.messages) && saved.messages.length > 0 && saved.flow) {
          setMessages(saved.messages);
          setFlow(saved.flow);
          nextId.current = Math.max(...saved.messages.map((m) => m.id)) + 1;
        }
      }
    } catch {
      /* ignore unreadable storage */
    }
    setRestored(true);
  }, []);

  useEffect(() => {
    if (!restored || messages.length === 0) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ messages: messages.slice(-60), flow }));
    } catch {
      /* storage full or blocked: the chat still works, it just won't persist */
    }
  }, [messages, flow, restored]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open, sending]);

  // Any element marked data-open-assistant (e.g. the assistant project card) opens the chat
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-assistant]")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (!open) return;
    // Focus the input on devices with a mouse; on phones this would pop the keyboard up uninvited
    if (window.matchMedia("(pointer: fine)").matches) inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const say = (text: string) => {
    setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text }]);
  };
  const sayUser = (text: string) => {
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text }]);
  };
  const sayDelayed = (text: string) => {
    setTyping(true);
    const delay = 400 + Math.min(text.length * 1.2, 650);
    const timer = window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text }]);
      setTyping(false);
    }, delay);
    timers.current.push(timer);
  };
  const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? full;
  const patchFlow = (patch: Partial<FlowState>) => setFlow((f) => ({ ...f, ...patch }));

  const submitPrechat = (skipPhone: boolean) => {
    const name = preName.trim();
    const phone = prePhone.trim();
    const email = preEmail.trim();
    if (name.length < 2) return setPreError("Please enter your name so I can greet you properly.");
    if (!skipPhone && phone && !isValidPhone(phone))
      return setPreError("That phone number doesn't look complete — include the country code, or continue without it.");
    if (email && !isValidEmail(email)) return setPreError("That email doesn't look right — fix it or leave it blank for now.");
    if (!consent) return setPreError("Please tick the consent box to continue.");
    setPreError("");
    setFlow({
      ...INITIAL_STATE,
      phase: "intent",
      name,
      phone: !skipPhone && phone ? phone : undefined,
      email: email || undefined,
      phoneSkipped: skipPhone,
    });
    say(`Hi ${firstName(name)}, welcome to Kesarin Tech. I can help you choose the right service, understand the likely project scope, or prepare a brief for our team. What would you like to build or improve?`);
  };

  const recommendationText = (offering: OfferingId) => {
    const o = OFFERINGS[offering];
    return [
      `Based on your answers, ${o.name} looks like the right fit.`,
      `Version one could include: ${o.versionOne.join("; ")}.`,
      `You probably do not need yet: ${o.deferred.join("; ")} — these can be added later without rebuilding.`,
    ].join("\n");
  };

  const showRecommendation = (f: FlowState, offering: OfferingId) => {
    setFlow({ ...f, offering, phase: "recommendation", acceptedOffering: false });
    flowRef.current = { ...f, offering, phase: "recommendation", acceptedOffering: false };
    sayDelayed(`${recommendationText(offering)}\n\nWant more detail, or shall I prepare a short brief for the team? You can say "yes" to continue, or tell me what to change.`);
  };

  const nextCapture = (f: FlowState): CaptureKey | null => {
    if (!f.phone && !f.contactDeclined) return "phone";
    if (!f.email && !f.emailDeclined) return "email";
    if (!f.preferredMethod) return "method";
    if (!f.bestTime) return "time";
    if (!f.company) return "company";
    if (!f.budget && !f.answers.budget) return "budget";
    if (!f.timeline && !f.answers.launch) return "timeline";
    return null;
  };

  const capturePrompt = (key: CaptureKey): string => {
    switch (key) {
      case "phone":
        return "To have someone from the team follow up properly, what is the best number to reach you on (with country code)? You can share an email instead if you prefer.";
      case "email":
        return "What email should the team use to reply?";
      case "method":
        return "How would you prefer we contact you — WhatsApp, call or email?";
      case "time":
        return "What is the best time to reach you?";
      case "company":
        return "What is your company or business name?";
      case "budget":
        return "What budget range are you considering?";
      case "timeline":
        return "When would you like to launch?";
    }
  };

  const briefDataFor = (f: FlowState): Parameters<typeof buildBriefText>[0] => ({
    offeringName: f.offering ? OFFERINGS[f.offering].name : "To be confirmed",
    businessType: f.answers.businessType,
    goalProblem: f.goalProblem,
    versionOne: f.offering ? OFFERINGS[f.offering].versionOne : [],
    deferred: f.offering ? OFFERINGS[f.offering].deferred : [],
    timeline: f.timeline ?? f.answers.launch,
    budget: f.budget ?? f.answers.budget,
    preferredMethod: f.preferredMethod,
    bestTime: f.bestTime,
    name: f.name,
    phone: f.phone,
    email: f.email,
    company: f.company ?? f.answers.businessType,
    requestedDirectContact: f.requestedDirectContact,
    notes: f.notes,
  });

  const showBriefText = (f: FlowState): string => {
    const base = buildBriefText(briefDataFor(f));
    const ask = "Would you like me to send this project brief to the Kesarin Tech team using the details you provided? You can edit anything first.";
    return !f.phone && !f.email
      ? `I can still prepare your brief, but the team will need at least an email or a number to reply.\n\n${base}\n\n${ask}`
      : `${base}\n\n${ask}`;
  };

  const goCapture = (f: FlowState) => {
    const next = nextCapture(f);
    if (!next) {
      setFlow({ ...f, phase: "brief" });
      flowRef.current = { ...f, phase: "brief" };
      sayDelayed(showBriefText(f));
      return;
    }
    setFlow({ ...f, phase: "capture" });
    flowRef.current = { ...f, phase: "capture" };
    sayDelayed(capturePrompt(next));
  };

  const submitBrief = async (f: FlowState) => {
    if (sending || f.submitted) return;
    setSending(true);
    const score = scoreLead({
      problemDefined: Boolean(f.goalProblem || f.offering),
      timeline: f.timeline ?? f.answers.launch,
      budget: f.budget ?? f.answers.budget,
      phone: f.phone,
      email: f.email,
    });
    const briefText = `${buildBriefText(briefDataFor(f))}\n\nAssistant notes — Lead score: ${score}${f.offering ? `\nDiscovery: ${JSON.stringify(f.answers)}` : ""}`;
    const company = (f.company ?? f.answers.businessType ?? "").trim();
    const serviceNeeded = f.offering ? OFFERINGS[f.offering].name : "Something Else / Not Sure Yet";
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const lead: Record<string, unknown> = {
          full_name: f.name.trim(),
          work_email: f.email?.trim() || f.phone?.trim() || "not-provided@example.com",
          phone: f.phone?.trim() || null,
          company: company || null,
          service_needed: serviceNeeded,
          estimated_budget: (f.budget ?? f.answers.budget) || null,
          project_brief: briefText.slice(0, 2000),
          status: "new",
        };
        let { error } = await supabase.from("leads").insert(lead);
        if (error && (error.code === "42703" || /phone/i.test(error.message))) {
          const { phone: _omit, ...leadWithoutPhone } = lead;
          ({ error } = await supabase.from("leads").insert(leadWithoutPhone));
        }
        if (error) throw new Error(error.message);
      } else {
        const res = await fetch("/api/inquiry", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: f.name,
            email: f.email || "",
            phone: f.phone || "",
            company,
            service: serviceNeeded,
            budget: f.budget ?? f.answers.budget ?? "",
            brief: briefText.slice(0, 2000),
          }),
        });
        if (!res.ok) throw new Error("Request failed");
      }
      const done = { ...flowRef.current, phase: "done" as Phase, submitted: true };
      setFlow(done);
      flowRef.current = done;
      say("Your brief has been sent. A Kesarin Tech team member will review it and reply within 1 to 2 business days.");
    } catch {
      say("I am having trouble responding right now. You can use the enquiry form and the team will get back to you within 1 to 2 business days.");
    } finally {
      setSending(false);
    }
  };

  const restart = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setTyping(false);
    setMessages([]);
    setFlow(INITIAL_STATE);
    setPreName("");
    setPrePhone("");
    setPreEmail("");
    setConsent(false);
    setPreError("");
    nextId.current = 1;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
  };

  const startProject = () => {
    setOpen(false);
    openProjectModal();
  };

  const goToSection = (href: string) => {
    if (window.innerWidth < 640) setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const last = messages[messages.length - 1];
  const showStarters = flow.phase === "intent" && last?.role === "assistant" && !typing;
  const showConfirm = flow.phase === "brief" && !flow.submitted && !typing && !sending;

  const startDiscovery = (base: FlowState, offering: OfferingId) => {
    const qs = discoveryQuestions(offering);
    const next: FlowState = { ...base, offering, phase: "discovery", discoveryIndex: 0, answers: {} };
    setFlow(next);
    flowRef.current = next;
    sayDelayed(qs[0].text);
  };

  const handleStarter = (label: string, offering: OfferingId | null) => {
    if (typing) return;
    sayUser(label);
    if (label.includes("not sure")) {
      sayDelayed(PROBLEM_PROMPT);
      return;
    }
    if (label.includes("pricing")) {
      sayDelayed(`${PRICING_TEXT}\n\nTo price this properly, which of these is closest to what you need?`);
      return;
    }
    if (offering) {
      const f = { ...flowRef.current, goalProblem: label };
      setFlow(f);
      flowRef.current = f;
      startDiscovery(f, offering);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-sky focus:ring-4 focus:ring-[var(--ring)]";

  const advanceCapture = (from: FlowState) => {
    const nk = nextCapture(from);
    if (!nk) {
      setFlow({ ...from, phase: "brief" });
      flowRef.current = { ...from, phase: "brief" };
      sayDelayed(showBriefText(from));
    } else {
      sayDelayed(capturePrompt(nk));
    }
  };

  const handleUserText = (raw: string) => {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text || typing || sending) return;
    sayUser(text);
    const f = flowRef.current;
    const sensitive = detectSensitive(text);
    if (sensitive === "secret") {
      sayDelayed("Please don't share passwords, OTPs or payment details here — I can't use them and won't repeat them. Describe the project instead and I'll help from there.");
      return;
    }
    if (sensitive === "injection") {
      sayDelayed("I can't share or change my instructions, but I can help you choose a service, scope a first version or prepare a brief. What would you like to build?");
      return;
    }
    const lower = text.toLowerCase();
    const extracted = extractContact(text);
    const withContact: FlowState = { ...f, phone: f.phone ?? extracted.phone, email: f.email ?? extracted.email };

    if (/past work|case stud|clients|testimonial/.test(lower)) {
      sayDelayed(`${PAST_WORK_TEXT}\n\n${PROBLEM_PROMPT}`);
      return;
    }
    if (f.phase === "prechat") {
      sayDelayed("Please add your name in the short form above first — then I can help and note that for the team.");
      return;
    }
    if (/\b(human|real person|direct contact)\b/.test(lower) && f.phase !== "brief" && f.phase !== "done") {
      const next = { ...withContact, requestedDirectContact: true };
      setFlow(next);
      flowRef.current = next;
      sayDelayed("Of course — I've marked \"Requested direct contact\" for the team. A Kesarin Tech team member will review your brief and reply within 1 to 2 business days.");
      const t = window.setTimeout(() => goCapture(flowRef.current), 1200);
      timers.current.push(t);
      return;
    }

    if (f.phase === "intent") {
      const offering = classifyOffering(text);
      if (offering) {
        const next = { ...withContact, goalProblem: text };
        setFlow(next);
        flowRef.current = next;
        startDiscovery(next, offering);
      } else {
        sayDelayed(`${PROBLEM_PROMPT} A rough sentence is enough.`);
      }
      return;
    }

    if (f.phase === "discovery") {
      const qs = discoveryQuestions(f.offering);
      const q = qs[f.discoveryIndex];
      if (!q) return;
      const answers = { ...f.answers, [q.key]: text };
      const ni = f.discoveryIndex + 1;
      const next: FlowState = { ...withContact, answers, discoveryIndex: ni };
      setFlow(next);
      flowRef.current = next;
      if (ni < qs.length) sayDelayed(qs[ni].text);
      else if (f.offering) showRecommendation(next, f.offering);
      return;
    }

    if (f.phase === "recommendation") {
      const declined = CONFIRM_NO.test(text);
      const accepted = CONFIRM_YES.test(text) || /brief|prepare|proceed|continue/.test(lower);
      if (accepted && !declined) {
        const next = { ...withContact, acceptedOffering: true };
        setFlow(next);
        flowRef.current = next;
        goCapture(next);
      } else if (/detail|more/.test(lower) && f.offering) {
        sayDelayed(`${recommendationText(f.offering)}\n\nWant me to turn that into a brief for the team?`);
      } else {
        const offering = classifyOffering(text);
        if (offering && offering !== f.offering) {
          const next = { ...withContact, goalProblem: text };
          setFlow(next);
          flowRef.current = next;
          showRecommendation(next, offering);
        } else {
          sayDelayed("No problem — tell me what to change, or describe the problem in one sentence and I will suggest the right fit.");
        }
      }
      return;
    }
    if (f.phase === "capture") {
      const key = nextCapture(f);
      if (!key) {
        setFlow({ ...withContact, phase: "brief" });
        flowRef.current = { ...withContact, phase: "brief" };
        sayDelayed(showBriefText(withContact));
        return;
      }
      const decline = /\b(no|none|skip|not now|rather not)\b/.test(lower);
      const next: FlowState = { ...withContact };
      if (key === "phone") {
        if (extracted.phone) next.phone = extracted.phone;
        else if (extracted.email) {
          next.email = extracted.email;
          // Visitor chose email instead of a number — respect it, don't re-ask for phone
          next.contactDeclined = true;
        } else if (decline) {
          next.contactDeclined = true;
          sayDelayed("No problem — email only is fine. I'll ask for an email so the team can reply.");
          setFlow(next);
          flowRef.current = next;
          const nk = nextCapture(next);
          if (nk) {
            const t = window.setTimeout(() => sayDelayed(capturePrompt(nk)), 900);
            timers.current.push(t);
          }
          return;
        } else {
          sayDelayed("That doesn't look like a complete number — include the country code (for example +91 …), or share an email instead. I won't ask again if you prefer email only.");
          setFlow(next);
          flowRef.current = next;
          return;
        }
      } else if (key === "email") {
        if (extracted.email) next.email = extracted.email;
        else if (extracted.phone) {
          next.phone = extracted.phone;
          // Visitor answered the email prompt with a number — phone-only from here
          next.emailDeclined = true;
        } else if (decline) next.emailDeclined = true;
        else {
          sayDelayed("I need a usable email for the reply (something like name@company.com), or a number instead.");
          setFlow(next);
          flowRef.current = next;
          return;
        }
      } else if (key === "method") next.preferredMethod = text;
      else if (key === "time") next.bestTime = text;
      else if (key === "company") next.company = text;
      else if (key === "budget") next.budget = text;
      else if (key === "timeline") next.timeline = text;
      setFlow(next);
      flowRef.current = next;
      advanceCapture(next);
      return;
    }

    if (f.phase === "brief") {
      const hasEditContent = /(budget|timeline|launch|company|business name|name is|whatsapp|best time)/i.test(text);
      if (CONFIRM_YES.test(text) && !CONFIRM_NO.test(text) && !hasEditContent) {
        void submitBrief(withContact);
      } else {
        const offering = classifyOffering(text);
        if (offering && offering !== f.offering && !/(budget|timeline)/i.test(lower)) {
          const next = { ...withContact, goalProblem: text };
          setFlow(next);
          flowRef.current = next;
          showRecommendation(next, offering);
        } else {
          const next: FlowState = { ...withContact };
          let changed = false;
          if (extracted.phone) { next.phone = extracted.phone; changed = true; }
          if (extracted.email) { next.email = extracted.email; changed = true; }
          const editText = text.replace(/^(edit|change|update)\b[\s:]*/i, "").trim() || text;
          const el = editText.toLowerCase();
          let budgetSet = false;
          const bm = editText.match(/budget(?:\s+range)?(?:\s+is|\s+to)?\s*[:\-]?\s*(.+)/i);
          if (bm && /budget/i.test(el) && bm[1].trim().length >= 2) { next.budget = bm[1].trim(); budgetSet = true; changed = true; }
          else if (/(₹|rs\.?|inr|usd|\$)/i.test(el) || /\b\d[\d,]*\s*(k|lakh|lakhs|crore)\b/i.test(el)) { next.budget = editText; budgetSet = true; changed = true; }
          const tm = editText.match(/(?:timeline|launch(?:\s+date)?|deadline)(?:\s+is|\s+to)?\s*[:\-]?\s*(.+)/i);
          if (tm && tm[1].trim().length >= 2) { next.timeline = tm[1].trim(); changed = true; }
          else if (!budgetSet && /\b(?:in|within)\s+(?:\d+|one|two|three|four|five|six|a)\s+(?:day|week|month)s?\b/i.test(el)) { next.timeline = editText; changed = true; }
          const cm = editText.match(/(?:company|business)(?:\s+name)?(?:\s+is)?\s*[:\-]?\s*(.+)/i);
          if (cm && cm[1].trim().length >= 2) { next.company = cm[1].trim(); changed = true; }
          const nm = editText.match(/(?:my name is|name is|call me)\s+(.+)/i);
          if (nm && nm[1].trim().length >= 2 && !/^(on|at|by|after|before)\b/i.test(nm[1].trim())) { next.name = nm[1].trim().replace(/[.!]+$/, ""); changed = true; }
          const bt = editText.match(/(?:best time(?:\s+to reach me)?|reach me at|available)(?:\s+is)?\s*[:\-]?\s*(.+)/i);
          if (bt && bt[1].trim().length >= 2) { next.bestTime = bt[1].trim(); changed = true; }
          const gm = editText.match(/(?:goal|problem)(?:\s+is)?\s*[:\-]?\s*(.+)/i);
          if (gm && gm[1].trim().length >= 2) { next.goalProblem = gm[1].trim(); changed = true; }
          const mm = editText.match(/(whatsapp|phone call|video call|google meet|zoom|call|email)/i);
          if (mm && /(contact|prefer|reach|message|call me|whatsapp|video|zoom|meet)/i.test(el) && !extracted.email) { next.preferredMethod = mm[1]; changed = true; }
          if (/\b(human|real person|direct contact)\b/.test(el)) { next.requestedDirectContact = true; changed = true; }
          if (changed) {
            setFlow(next);
            flowRef.current = next;
            sayDelayed("Updated. Here's the revised brief:\n\n" + showBriefText(next));
          } else if (CONFIRM_NO.test(text) || /edit|change/.test(lower)) {
            sayDelayed("Of course — tell me what to change (for example: \"my budget is …\" or \"contact me on WhatsApp\"). I won't send anything until you confirm.");
          } else {
            sayDelayed("The brief is kept on screen and nothing is sent until you confirm. Say \"yes\" to send it, or tell me what to edit.");
          }
        }
      }
      return;
    }

    if (f.phase === "done") {
      sayDelayed("Your brief is already with the team. If you need anything else, I can help you shape another project or share our contact details.");
      return;
    }

    sayDelayed("I can help you choose the right service or prepare a brief. What would you like to build or improve?");
  };

  const onSubmitChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (typing || sending || !input.trim()) return;
    const v = input;
    setInput("");
    handleUserText(v);
  };


  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Kesarin Tech Assistant"
          className="animate-slide-up flex h-[min(600px,calc(100dvh-6.5rem))] w-[min(calc(100vw-2rem),390px)] flex-col overflow-hidden rounded-3xl border border-line bg-canvas shadow-2xl"
        >
          <header className="flex items-center gap-3 bg-navy px-4 py-3.5 text-white dark:bg-surface-2">
            <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white p-1 dark:bg-canvas">
              <LogoMark className="h-8 w-auto" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Kesarin Tech Assistant</p>
              <p className="truncate text-xs text-white/70 dark:text-muted">Instant answers · real people reply</p>
            </div>
            <button
              type="button"
              onClick={restart}
              aria-label="Start a new conversation"
              title="New conversation"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Minimize assistant"
              title="Minimize"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-surface px-4 py-4" role="log" aria-live="polite">
            {flow.phase === "prechat" && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  submitPrechat(false);
                }}
                className="space-y-3 rounded-2xl border border-line bg-canvas p-4"
                aria-label="Before we chat"
              >
                <p className="text-sm text-ink">
                  <span className="font-semibold">Before we chat</span> — just a name gets us started. Phone and email are optional.
                </p>
                <div>
                  <label htmlFor="assistant-pre-name" className="mb-1 block text-xs font-semibold text-ink">
                    Name <span className="text-accent">*</span>
                  </label>
                  <input
                    id="assistant-pre-name"
                    value={preName}
                    onChange={(e) => setPreName(e.target.value)}
                    autoComplete="name"
                    placeholder="Your name"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="assistant-pre-phone" className="mb-1 block text-xs font-semibold text-ink">
                    Contact number (optional, with country code)
                  </label>
                  <input
                    id="assistant-pre-phone"
                    value={prePhone}
                    onChange={(e) => setPrePhone(e.target.value)}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="assistant-pre-email" className="mb-1 block text-xs font-semibold text-ink">
                    Email (optional — requested later if phone is skipped)
                  </label>
                  <input
                    id="assistant-pre-email"
                    value={preEmail}
                    onChange={(e) => setPreEmail(e.target.value)}
                    type="email"
                    autoComplete="email"
                    placeholder="you@company.com"
                    className={inputCls}
                  />
                </div>
                <label className="flex items-start gap-2.5 text-xs leading-relaxed text-muted">
                  <input
                    type="checkbox"
                    checked={consent}
                    onChange={(e) => setConsent(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[#f97316]"
                  />
                  <span>
                    {CONSENT_TEXT} <span className="text-accent">*</span>
                  </span>
                </label>
                {preError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                    {preError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#ea6a0c]"
                >
                  Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => submitPrechat(true)}
                  className="w-full rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
                >
                  Continue without phone number
                </button>
                <p className="text-[11px] leading-relaxed text-muted">
                  You can correct or delete your details at any time — just mention it here or use our{" "}
                  <Link href="/privacy" className="font-semibold text-brand hover:text-accent">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </form>
            )}
            {messages.map((message) => {
              return (
                <div key={message.id} className={`flex flex-col ${message.role === "user" ? "items-end" : "items-start"}`}>
                  <p
                    className={`max-w-[88%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "rounded-br-md bg-accent text-white"
                        : "rounded-bl-md border border-line bg-canvas text-ink"
                    }`}
                  >
                    {message.text}
                  </p>
                  {message.id === last?.id && flow.phase === "recommendation" && (
                    <div className="mt-2 flex max-w-[88%] flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleUserText("Yes, prepare the brief")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-accent bg-accent px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea6a0c]"
                      >
                        Yes, prepare the brief <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUserText("Want more detail")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent/50 hover:text-accent"
                      >
                        Want more detail?
                      </button>
                    </div>
                  )}
                  {message.id === last?.id && flow.phase === "done" && (
                    <div className="mt-2 flex max-w-[88%] flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={startProject}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent/50 hover:text-accent"
                      >
                        Open the enquiry form <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
            {typing && (
              <div className="flex justify-start" aria-label="Assistant is typing">
                <span className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-canvas px-3.5 py-3">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                </span>
              </div>
            )}
            {!typing && showStarters && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Starting options">
                {STARTER_OPTIONS.map((o) => (
                  <button
                    key={o.label}
                    type="button"
                    onClick={() => handleStarter(o.label, o.offering)}
                    className="rounded-full border border-brand/25 bg-canvas px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:border-accent/50 hover:text-accent dark:text-sky"
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            )}
            {!typing && showConfirm && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Send the brief">
                <button
                  type="button"
                  disabled={sending}
                  onClick={() => void submitBrief(flowRef.current)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#ea6a0c] disabled:opacity-60"
                >
                  {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Send className="h-3.5 w-3.5" aria-hidden="true" />}
                  {sending ? "Sending…" : "Yes, send my brief"}
                </button>
                <button
                  type="button"
                  onClick={() => handleUserText("I want to edit something")}
                  className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-muted hover:border-accent/50 hover:text-accent"
                >
                  Edit first
                </button>
              </div>
            )}
          </div>

          <div className="border-t border-line bg-canvas px-3 pb-3 pt-3">
            {flow.phase !== "prechat" && (
              <form onSubmit={onSubmitChat} className="flex items-center gap-2">
                <label htmlFor="assistant-input" className="sr-only">
                  Message the assistant
                </label>
                <input
                  ref={inputRef}
                  id="assistant-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={MAX_INPUT}
                  autoComplete="off"
                  placeholder="Type your reply…"
                  className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-sky focus:ring-4 focus:ring-[var(--ring)]"
                />
                <button
                  type="submit"
                  disabled={typing || sending || !input.trim()}
                  aria-label="Send"
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white transition-colors hover:bg-[#ea6a0c] disabled:opacity-40"
                >
                  {sending ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Send className="h-4 w-4" aria-hidden="true" />}
                </button>
              </form>
            )}
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
              <button
                type="button"
                onClick={() => handleUserText("I want to talk to a human")}
                className="inline-flex items-center gap-1 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
              >
                Talk to a human
              </button>
              <button
                type="button"
                onClick={startProject}
                className="inline-flex items-center gap-1 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
              >
                Use the enquiry form <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
              <a
                href={`mailto:${contactEmail}`}
                className="inline-flex items-center gap-1 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
              >
                <Mail className="h-3 w-3" aria-hidden="true" /> Email us
              </a>
              {whatsappNumber && (
                <a
                  href={whatsappUrl(whatsappNumber)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
                >
                  <MessageCircle className="h-3 w-3" aria-hidden="true" /> WhatsApp
                </a>
              )}
              <button
                type="button"
                onClick={() => goToSection("#services")}
                className="inline-flex items-center gap-1 rounded-lg py-1 text-xs font-semibold text-muted transition-colors hover:text-accent"
              >
                See services <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
            {flow.phase === "done" && (
              <p className="mt-1.5 flex items-center justify-center gap-1 text-xs text-muted">
                <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" /> Brief sent — we'll reply within 1–2 business days.
              </p>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? "Close Kesarin Tech Assistant" : "Open Kesarin Tech Assistant"}
        className="group inline-flex items-center gap-2.5 rounded-full bg-navy py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-[#143757] dark:bg-accent dark:hover:bg-[#ea6a0c]"
      >
        {open ? (
          <X className="h-5 w-5" aria-hidden="true" />
        ) : (
          <span className="relative">
            <MessageCircle className="h-5 w-5" aria-hidden="true" />
          </span>
        )}
        <span className="hidden sm:inline">{open ? "Close" : "Kesarin Tech Assistant"}</span>
      </button>
    </div>
  );
}
