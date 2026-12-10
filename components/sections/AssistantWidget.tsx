"use client";

/**
 * Floating bottom-right "Kesarin Tech Assistant" — a lead qualifier, not a FAQ bot.
 *
 * Stage 0 pre-chat contact form (name required, phone optional, consent required)
 * → greeting + six starting options → one-question-at-a-time discovery (max 6)
 * → recommendation with version-one scope → staged lead capture → brief review →
 * submit on explicit confirmation.
 *
 * Incremental persistence: submitting the pre-chat form immediately creates an
 * `assistant_conversations` row; every message is appended to
 * `assistant_messages`; the moment a phone number or email is known a linked
 * `leads` row is created (status "new") and updated as the visitor shares
 * more details — nothing waits for the final brief confirmation. Final
 * confirm updates that same lead row with the full brief (or inserts one if
 * incremental saving was unavailable, e.g. SQL not yet run). Rules/copy live
 * in lib/assistant-flow.ts; answers stay deterministic and honest.
 */
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check, Loader2, Mail, MessageCircle, Minimize2, RotateCcw, Send, X } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { OPEN_ASSISTANT_EVENT, openProjectModal } from "@/lib/project-events";
import {
  CONSENT_TEXT,
  CONSENT_HINDI_TEXT,
  OFFERINGS,
  assistantCopy,
  buildBriefText,
  classifyOffering,
  detectAssistantLanguage,
  detectSensitive,
  discoveryQuestions,
  extractContact,
  isHumanRequest,
  isPastWorkQuery,
  isValidEmail,
  isValidPhone,
  localizedCapturePrompt,
  localizedGreeting,
  localizedRecommendationText,
  looksLikeConfirmation,
  looksLikeDecline,
  starterOptionsFor,
  scoreLead,
  type AssistantLanguage,
  type DiscoveryKey,
  type OfferingId,
  type ReplyLanguage,
} from "@/lib/assistant-flow";
import type { SupabaseClient } from "@supabase/supabase-js";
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
  languageMode: AssistantLanguage;
  replyLanguage: ReplyLanguage;
  briefEnglishNoticeShown: boolean;
  otherLanguageNoticeShown: boolean;
  /** Incremental-saving ids (Supabase rows captured as soon as they exist). */
  sessionId?: string;
  conversationId?: string;
  leadId?: string;
  /** True once a usable phone/email is known to the server (lead row created). */
  leadSaved: boolean;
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
  languageMode: "english",
  replyLanguage: "english",
  briefEnglishNoticeShown: false,
  otherLanguageNoticeShown: false,
  leadSaved: false,
};

const STORAGE_KEY = "kesarintech-assistant-flow-v4";
const MAX_INPUT = 500;
// Canonical synthetic labels for button clicks. Localized buttons send their
// English equivalents through handleUserText so language detection never
// flips just because the visitor tapped a button.
const SYNTHETIC_TEXTS = new Set(["I want to talk to a human", "Yes, prepare the brief", "Want more detail", "I want to edit something"]);

let dbReadyFlag = false;

type Props = { contactEmail: string; whatsappNumber?: string; initialOpen?: boolean };

export default function AssistantWidget({ contactEmail, whatsappNumber = "", initialOpen = false }: Props) {
  const [open, setOpen] = useState(initialOpen);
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
    dbReadyFlag = typeof window !== "undefined" && isSupabaseConfigured();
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

  // Any element marked data-open-assistant (e.g. the assistant project card) opens the chat.
  // The lazy entry component normally handles this before the widget mounts;
  // keeping the listener here covers the already-mounted case too.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-assistant]")) {
        e.preventDefault();
        setOpen(true);
      }
    };
    const onOpenEvent = () => setOpen(true);
    document.addEventListener("click", onClick);
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpenEvent);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpenEvent);
    };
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
    persist(flowRef.current, { role: "assistant", text });
  };
  const sayUser = (text: string) => {
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text }]);
    persist(flowRef.current, { role: "user", text });
  };
  const sayDelayed = (text: string) => {
    setTyping(true);
    const delay = 400 + Math.min(text.length * 1.2, 650);
    const timer = window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text }]);
      setTyping(false);
      persist(flowRef.current, { role: "assistant", text });
    }, delay);
    timers.current.push(timer);
  };
  const firstName = (full: string) => full.trim().split(/\s+/)[0] ?? full;
  const patchFlow = (patch: Partial<FlowState>) => setFlow((f) => ({ ...f, ...patch }));

  // ---------------------------------------------------------------------------
  // Incremental persistence (fire-and-forget; chat never waits on the network)
  // ---------------------------------------------------------------------------
  const db = (): SupabaseClient | null => {
    if (!dbReadyFlag || !isSupabaseConfigured()) return null;
    try {
      return createClient();
    } catch {
      return null;
    }
  };

  const scoreFor = (f: FlowState) =>
    scoreLead({
      problemDefined: Boolean(f.goalProblem || f.offering),
      timeline: f.timeline ?? f.answers.launch,
      budget: f.budget ?? f.answers.budget,
      phone: f.phone,
      email: f.email,
    });

  const conversationSnapshot = (f: FlowState): Record<string, unknown> => ({
    session_id: f.sessionId ?? "",
    lead_id: f.leadId ?? null,
    visitor_name: f.name?.trim() || null,
    visitor_phone: f.phone?.trim() || null,
    visitor_email: f.email?.trim() || null,
    company: (f.company ?? f.answers.businessType)?.trim() || null,
    service_needed: f.offering ? OFFERINGS[f.offering].name : null,
    estimated_budget: (f.budget ?? f.answers.budget)?.trim() || null,
    timeline: (f.timeline ?? f.answers.launch)?.trim() || null,
    preferred_method: f.preferredMethod?.trim() || null,
    best_time: f.bestTime?.trim() || null,
    goal_problem: f.goalProblem?.trim() || null,
    language_mode: f.languageMode,
    language_label: f.languageMode === "english" ? "English" : f.languageMode === "hindi" ? "Hindi" : f.languageMode === "hinglish" ? "Hinglish" : "Mixed (English + Hindi)",
    phase: f.phase,
    status: f.submitted ? "submitted" : f.phase === "brief" ? "brief_ready" : "open",
    lead_score: scoreFor(f),
    answers: f.answers,
    brief_text: f.phase === "brief" || f.submitted ? buildBriefText(briefDataFor(f)).slice(0, 4000) : null,
    requested_direct_contact: Boolean(f.requestedDirectContact),
    last_message_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  });

  const newUuid = (): string =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now().toString(16)}-${Math.random().toString(16).slice(2)}-4000-8000-${Math.random().toString(16).slice(2).padStart(12, "0")}`;

  const upsertConversation = async (f: FlowState): Promise<void> => {
    const client = db();
    if (!client || !f.sessionId) return;
    const conversationId = f.conversationId ?? newUuid();
    const row = { id: conversationId, ...conversationSnapshot(f) };
    const { error } = await client
      .from("assistant_conversations")
      .upsert(row, { onConflict: "session_id" });
    if (error) throw error;
    if (conversationId !== f.conversationId) {
      const next: FlowState = { ...flowRef.current, conversationId };
      flowRef.current = next;
      setFlow(next);
    }
  };

  const leadPayload = (f: FlowState): Record<string, unknown> => {
    const company = (f.company ?? f.answers.businessType ?? "").trim();
    const serviceNeeded = f.offering ? OFFERINGS[f.offering].name : "Something Else / Not Sure Yet";
    const score = scoreFor(f);
    const brief = buildBriefText(briefDataFor(f));
    const notes = `${brief}\n\nAssistant notes — Lead score: ${score}${f.offering ? `\nDiscovery: ${JSON.stringify(f.answers)}` : ""}${f.languageMode !== "english" ? `\nConversation language: ${f.languageMode}` : ""}`;
    return {
      full_name: f.name.trim() || "Assistant visitor",
      work_email: f.email?.trim() || f.phone?.trim() || "not-provided@example.com",
      phone: f.phone?.trim() || null,
      company: company || null,
      service_needed: serviceNeeded,
      estimated_budget: (f.budget ?? f.answers.budget) || null,
      project_brief: notes.slice(0, 4000),
      status: "new",
    };
  };

  /** Create the linked leads row as soon as a phone/email is known; update it afterwards. */
  const ensureLeadSaved = async (f: FlowState): Promise<void> => {
    const client = db();
    if (!client || !f.sessionId) return;
    const hasContact = Boolean(f.phone?.trim() || f.email?.trim());
    if (!hasContact && !f.leadId) return;
    const payload = leadPayload(f);
    let leadId = f.leadId;
    if (!leadId) {
      // Client-generated id: anon has no SELECT on leads, so no RETURNING read.
      leadId = newUuid();
      const { error } = await client.from("leads").insert({ id: leadId, ...payload });
      if (error) {
        if (error.code === "42703" || /phone/i.test(error.message)) {
          const { phone: _omit, ...withoutPhone } = payload;
          const retry = await client.from("leads").insert({ id: leadId, ...withoutPhone });
          if (retry.error) throw retry.error;
        } else {
          throw error;
        }
      }
      if (leadId && f.conversationId) {
        await client.from("assistant_conversations").update({ lead_id: leadId }).eq("id", f.conversationId);
      }
    } else {
      const { phone: _omit, ...withoutPhone } = payload;
      const { error } = await client.from("leads").update(payload).eq("id", leadId);
      if (error && (error.code === "42703" || /phone/i.test(error.message))) {
        const retry = await client.from("leads").update(withoutPhone).eq("id", leadId);
        if (retry.error) throw retry.error;
      } else if (error) {
        throw error;
      }
    }
    if (leadId && leadId !== f.leadId) {
      const next: FlowState = { ...flowRef.current, leadId, leadSaved: true, conversationId: flowRef.current.conversationId };
      flowRef.current = next;
      setFlow(next);
    } else if (!f.leadSaved) {
      const next: FlowState = { ...flowRef.current, leadSaved: true };
      flowRef.current = next;
      setFlow(next);
    }
  };

  const appendMessage = async (role: "user" | "assistant", text: string, phase?: string): Promise<void> => {
    const f = flowRef.current;
    const client = db();
    if (!client || !f.sessionId || !f.conversationId) return;
    const clean = role === "user" && detectSensitive(text) === "secret" ? "[Sensitive content redacted]" : text.slice(0, 2000);
    const { error } = await client.from("assistant_messages").insert({
      conversation_id: f.conversationId,
      lead_id: f.leadId ?? null,
      role,
      text: clean,
      phase: phase ?? f.phase,
    });
    if (error) throw error;
  };

  const persist = (f: FlowState, message?: { role: "user" | "assistant"; text: string }) => {
    const p = (async () => {
      await upsertConversation(f);
      if (message) await appendMessage(message.role, message.text, f.phase);
      await ensureLeadSaved(flowRef.current);
      // Re-upsert so lead_id/score reflect any lead just created.
      await upsertConversation(flowRef.current);
    })().catch(() => {
      /* Offline or SQL not yet run — chat continues; final submit has its own fallback. */
    });
    void p;
  };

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
    const next: FlowState = {
      ...INITIAL_STATE,
      phase: "intent",
      name,
      phone: !skipPhone && phone ? phone : undefined,
      email: email || undefined,
      phoneSkipped: skipPhone,
      sessionId: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`,
    };
    setFlow(next);
    flowRef.current = next;
    // Save immediately: conversation row now; a linked lead row right away if
    // a phone/email was provided. Fire-and-forget — never blocks the chat.
    void (async () => {
      try {
        await upsertConversation(next);
        if (next.phone || next.email) await ensureLeadSaved(flowRef.current);
      } catch {
        /* offline / SQL pending — final brief submit still has its fallback */
      }
    })();
    say(localizedGreeting(firstName(name), "english"));
  };

  const recommendationText = (offering: OfferingId, language: ReplyLanguage = "english") => localizedRecommendationText(offering, language);

  const showRecommendation = (f: FlowState, offering: OfferingId) => {
    setFlow({ ...f, offering, phase: "recommendation", acceptedOffering: false });
    flowRef.current = { ...f, offering, phase: "recommendation", acceptedOffering: false };
    const follow = f.replyLanguage === "hinglish"
      ? "Aur detail chahiye, ya team ke liye short brief taiyaar kar doon? Aage badhne ke liye \"haan\" boliye, ya bataiye kya change karna hai."
      : f.replyLanguage === "hindi"
        ? "और detail चाहिए, या team के लिए short brief तैयार कर दूँ? आगे बढ़ने के लिए \"हाँ\" बोलिए, या बताइए क्या change करना है।"
        : "Want more detail, or shall I prepare a short brief for the team? You can say \"yes\" to continue, or tell me what to change.";
    sayDelayed(`${recommendationText(offering, f.replyLanguage)}\n\n${follow}`);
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

  const capturePrompt = (key: CaptureKey, language: ReplyLanguage = "english"): string => localizedCapturePrompt(key, language);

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
    conversationLanguageMode: f.languageMode,
  });

  const showBriefText = (f: FlowState): string => {
    const base = buildBriefText(briefDataFor(f));
    const c = assistantCopy(f.replyLanguage);
    const parts: string[] = [];
    if (!f.phone && !f.email) parts.push(c.briefMissingContactWarning);
    if (f.languageMode !== "english" && !f.briefEnglishNoticeShown) parts.push(c.briefEnglishNotice);
    return [...parts, base, c.briefSendPrompt].join("\n\n");
  };

  const goCapture = (f: FlowState) => {
    const next = nextCapture(f);
    if (!next) {
      const shown: FlowState = { ...f, phase: "brief", briefEnglishNoticeShown: true };
      setFlow(shown);
      flowRef.current = shown;
      sayDelayed(showBriefText(shown));
      return;
    }
    const cap: FlowState = { ...f, phase: "capture" };
    setFlow(cap);
    flowRef.current = cap;
    sayDelayed(capturePrompt(next, f.replyLanguage ?? "english"));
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
        const stripPhone = (row: Record<string, unknown>) => {
          const { phone: _omit, ...rest } = row;
          void _omit;
          return rest;
        };
        let error: { message: string; code?: string } | null = null;
        if (f.leadId) {
          // Lead already created incrementally — update it with the final brief.
          const upd = await supabase.from("leads").update(lead).eq("id", f.leadId);
          error = upd.error;
          if (error && (error.code === "42703" || /phone/i.test(error.message))) {
            ({ error } = await supabase.from("leads").update(stripPhone(lead)).eq("id", f.leadId));
          }
        } else {
          // Client-generated id (anon cannot read leads back for RETURNING).
          const newId = newUuid();
          const ins = await supabase.from("leads").insert({ id: newId, ...lead });
          error = ins.error;
          if (error && (error.code === "42703" || /phone/i.test(error.message))) {
            const retry = await supabase.from("leads").insert({ id: newId, ...stripPhone(lead) });
            error = retry.error;
          }
          if (!error && f.conversationId) {
            void supabase.from("assistant_conversations").update({ lead_id: newId }).eq("id", f.conversationId);
          }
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
      if (isSupabaseConfigured()) {
        void (async () => {
          try {
            await upsertConversation(done);
            await appendMessage("assistant", assistantCopy(done.replyLanguage ?? "english").briefSentText, "done");
          } catch {
            /* best-effort */
          }
        })();
      }
      say(assistantCopy(flowRef.current.replyLanguage ?? "english").briefSentText);
    } catch {
      say(assistantCopy(flowRef.current.replyLanguage ?? "english").briefSendError);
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
  const currentLanguage = (flow.replyLanguage ?? "english") as ReplyLanguage;
  const starterOptions = starterOptionsFor(currentLanguage);
  const briefConfirmLabel = currentLanguage === "hinglish" ? "Haan, brief bhej dijiye" : currentLanguage === "hindi" ? "हाँ, brief भेज दीजिए" : "Yes, send my brief";
  const briefEditLabel = currentLanguage === "hinglish" ? "Pehle edit karna hai" : currentLanguage === "hindi" ? "पहले edit करना है" : "Edit first";

  const startDiscovery = (base: FlowState, offering: OfferingId, language: ReplyLanguage = "english") => {
    const qs = discoveryQuestions(offering, language);
    const next: FlowState = { ...base, offering, phase: "discovery", discoveryIndex: 0, answers: {} };
    setFlow(next);
    flowRef.current = next;
    sayDelayed(qs[0].text);
  };

  const handleStarter = (label: string, offering: OfferingId | null) => {
    if (typing) return;
    sayUser(label);
    const detected = detectAssistantLanguage(label);
    const current: FlowState = { ...flowRef.current, languageMode: detected.mode, replyLanguage: detected.replyLanguage };
    setFlow(current);
    flowRef.current = current;
    const c = assistantCopy(detected.replyLanguage);
    const isNotSure = /not sure|समझ नहीं|samajh nahi/i.test(label);
    const isPricing = /pricing|timeline discuss/i.test(label);
    if (isNotSure) {
      sayDelayed(c.problemPrompt);
      return;
    }
    if (isPricing) {
      sayDelayed(`${c.pricingText}\n\n${c.pricingFollowUp}`);
      return;
    }
    if (offering) {
      const f = { ...current, goalProblem: label };
      setFlow(f);
      flowRef.current = f;
      startDiscovery(f, offering, detected.replyLanguage);
    }
  };

  const inputCls =
    "w-full rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-sky focus:ring-4 focus:ring-[var(--ring)]";

  const advanceCapture = (from: FlowState) => {
    const nk = nextCapture(from);
    if (!nk) {
      const shown: FlowState = { ...from, phase: "brief", briefEnglishNoticeShown: true };
      setFlow(shown);
      flowRef.current = shown;
      sayDelayed(showBriefText(shown));
    } else {
      sayDelayed(capturePrompt(nk, from.replyLanguage ?? "english"));
    }
  };

  const handleUserText = (raw: string) => {
    const text = raw.trim().slice(0, MAX_INPUT);
    if (!text || typing || sending) return;
    sayUser(text);
    const synthetic = SYNTHETIC_TEXTS.has(text);
    const detected = detectAssistantLanguage(text);
    const base = flowRef.current;
    // Re-detect language/script on every real visitor message. Synthetic
    // button labels keep the active language so taps never flip it.
    const f: FlowState = synthetic ? base : { ...base, languageMode: detected.mode, replyLanguage: detected.replyLanguage };
    flowRef.current = f;
    const c = assistantCopy(f.replyLanguage);
    const sensitive = detectSensitive(text);
    if (sensitive === "secret") {
      sayDelayed(c.secretGuard);
      setFlow(f);
      return;
    }
    if (sensitive === "injection") {
      sayDelayed(c.injectionGuard);
      setFlow(f);
      return;
    }
    const lower = text.toLowerCase();
    const extracted = extractContact(text);
    const withContact: FlowState = { ...f, phone: f.phone ?? extracted.phone, email: f.email ?? extracted.email };
    flowRef.current = withContact;

    if (detected.isOtherLanguage && !f.otherLanguageNoticeShown && !synthetic) {
      const next: FlowState = { ...withContact, otherLanguageNoticeShown: true };
      setFlow(next);
      flowRef.current = next;
      sayDelayed(`${c.otherLanguageNotice}\n\n${c.problemPrompt}`);
      return;
    }
    if (isPastWorkQuery(text)) {
      sayDelayed(`${c.pastWorkText}\n\n${c.problemPrompt}`);
      setFlow(withContact);
      return;
    }
    if (f.phase === "prechat") {
      sayDelayed(c.nameFirstPrompt);
      setFlow(withContact);
      return;
    }
    if ((isHumanRequest(text) || text === "I want to talk to a human") && f.phase !== "brief" && f.phase !== "done") {
      const next = { ...withContact, requestedDirectContact: true };
      setFlow(next);
      flowRef.current = next;
      sayDelayed(c.humanAcknowledged);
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
        startDiscovery(next, offering, f.replyLanguage);
      } else {
        sayDelayed(c.intentFallback);
        setFlow(withContact);
      }
      return;
    }

    if (f.phase === "discovery") {
      const qs = discoveryQuestions(f.offering, f.replyLanguage);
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
      const declined = looksLikeDecline(text);
      const accepted = looksLikeConfirmation(text) || /brief|prepare|proceed|continue|taiyaar|तैयार|बनाइए|bana dijiye|bana do/.test(lower);
      const moreDetail = /detail|more|aur detail|और detail|और बताइए|aur batao/.test(lower);
      if (accepted && !declined && !moreDetail) {
        const next = { ...withContact, acceptedOffering: true };
        setFlow(next);
        flowRef.current = next;
        goCapture(next);
      } else if (moreDetail && f.offering) {
        const follow = f.replyLanguage === "hinglish" ? "Kya main isko team ke liye brief mein convert kar doon?" : f.replyLanguage === "hindi" ? "क्या मैं इसे team के लिए brief में convert कर दूँ?" : "Want me to turn that into a brief for the team?";
        sayDelayed(`${recommendationText(f.offering, f.replyLanguage)}\n\n${follow}`);
        setFlow(withContact);
      } else {
        const offering = classifyOffering(text);
        if (offering && offering !== f.offering) {
          const next = { ...withContact, goalProblem: text };
          setFlow(next);
          flowRef.current = next;
          showRecommendation(next, offering);
        } else {
          sayDelayed(c.recommendationChangePrompt);
          setFlow(withContact);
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
      const decline = looksLikeDecline(text) && !extracted.phone && !extracted.email;
      const next: FlowState = { ...withContact };
      if (key === "phone") {
        if (extracted.phone) next.phone = extracted.phone;
        else if (extracted.email) {
          next.email = extracted.email;
          // Visitor chose email instead of a number — respect it, don't re-ask for phone
          next.contactDeclined = true;
        } else if (decline) {
          next.contactDeclined = true;
          sayDelayed(c.emailDeclinedAck);
          setFlow(next);
          flowRef.current = next;
          const nk = nextCapture(next);
          if (nk) {
            const t = window.setTimeout(() => sayDelayed(capturePrompt(nk, f.replyLanguage)), 900);
            timers.current.push(t);
          }
          return;
        } else {
          sayDelayed(c.phoneInvalidPrompt);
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
          sayDelayed(c.emailInvalidPrompt);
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
      const hasEditContent = /(budget|timeline|launch|company|business name|name is|whatsapp|best time|mera budget|budget hai|company ka naam|business ka naam|naam hai|समय|बजट|कंपनी)/i.test(text);
      if ((looksLikeConfirmation(text) && !looksLikeDecline(text) && !hasEditContent) || text === "Yes, prepare the brief") {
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
            const shown = { ...next, briefEnglishNoticeShown: true };
            setFlow(shown);
            flowRef.current = shown;
            sayDelayed(`${c.briefUpdatedPrefix}\n\n` + showBriefText(shown));
          } else if (looksLikeDecline(text) || /edit|change|बदल|edit kijiye|badal/.test(lower)) {
            sayDelayed(c.briefEditHint);
            setFlow(withContact);
          } else {
            sayDelayed(c.briefHeldPrompt);
            setFlow(withContact);
          }
        }
      }
      return;
    }

    if (f.phase === "done") {
      sayDelayed(c.doneText);
      setFlow(withContact);
      return;
    }

    sayDelayed(c.fallbackPrompt);
    setFlow(withContact);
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
                    <span className="mt-1 block text-[11px] leading-relaxed text-muted/90">{CONSENT_HINDI_TEXT}</span>
                  </span>
                </label>
                {preError && (
                  <p className="text-xs font-medium text-red-600 dark:text-red-400" role="alert">
                    {preError}
                  </p>
                )}
                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-accent-ink transition-colors hover:bg-[#a8380a] dark:hover:bg-[#ea6a0c]"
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
                        ? "rounded-br-md bg-accent text-accent-ink"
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
                        className="inline-flex items-center gap-1.5 rounded-lg border border-accent bg-accent px-2.5 py-1.5 text-xs font-semibold text-accent-ink hover:bg-[#a8380a] dark:hover:bg-[#ea6a0c]"
                      >
                        {currentLanguage === "hinglish" ? "Haan, brief taiyaar kijiye" : currentLanguage === "hindi" ? "हाँ, brief तैयार कीजिए" : "Yes, prepare the brief"} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUserText("Want more detail")}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-accent/50 hover:text-accent"
                      >
                        {currentLanguage === "hinglish" ? "Aur detail chahiye?" : currentLanguage === "hindi" ? "और detail चाहिए?" : "Want more detail?"}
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
                {starterOptions.map((o) => (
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
                  className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-ink hover:bg-[#a8380a] disabled:opacity-60 dark:hover:bg-[#ea6a0c]"
                >
                  {sending ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" /> : <Send className="h-3.5 w-3.5" aria-hidden="true" />}
                  {sending ? "Sending…" : briefConfirmLabel}
                </button>
                <button
                  type="button"
                  onClick={() => handleUserText("I want to edit something")}
                  className="rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-muted hover:border-accent/50 hover:text-accent"
                >
                  {briefEditLabel}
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
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-ink transition-colors hover:bg-[#a8380a] disabled:opacity-40 dark:hover:bg-[#ea6a0c]"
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
                {currentLanguage === "hinglish" ? "Insaan se baat karna hai" : currentLanguage === "hindi" ? "व्यक्ति से बात करनी है" : "Talk to a human"}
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
        className="group inline-flex items-center gap-2.5 rounded-full bg-navy py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-[#143757] dark:bg-accent dark:text-accent-ink dark:hover:bg-[#ea6a0c]"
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
