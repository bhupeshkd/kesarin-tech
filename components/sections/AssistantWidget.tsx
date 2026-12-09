"use client";

/**
 * Floating bottom-right "Kesarin Tech Assistant".
 * Visitors type a question (or tap a suggestion); answers come instantly from the
 * built-in knowledge base in lib/assistant.ts (no API, works on static hosting), with
 * action buttons (discuss your project, jump to a section, email, WhatsApp) and follow-up
 * suggestions. The conversation survives reloads for the browser session.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Mail, MessageCircle, Minimize2, RotateCcw, Send, X } from "lucide-react";
import { LogoMark } from "@/components/ui/Logo";
import { openProjectModal } from "@/components/ProjectModal";
import {
  FOLLOW_UP_LABELS,
  GREETING_TEXT,
  STARTER_TOPICS,
  matchTopic,
  topicById,
  type AssistantAction,
  type TopicId,
} from "@/lib/assistant";
import { whatsappUrl } from "@/lib/site-helpers";

interface Message {
  id: number;
  role: "assistant" | "user";
  text: string;
  /** Topic an assistant answer came from: drives its action buttons and follow-ups. */
  topic?: TopicId;
}

const STORAGE_KEY = "kesarintech-assistant";
const MAX_INPUT = 300;
const GREETING: Message = { id: 0, role: "assistant", text: GREETING_TEXT };

type Props = { contactEmail: string; whatsappNumber?: string };

export default function AssistantWidget({ contactEmail, whatsappNumber = "" }: Props) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([GREETING]);
  const [typing, setTyping] = useState(false);
  const [input, setInput] = useState("");
  const timers = useRef<number[]>([]);
  const nextId = useRef(1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Restore this session's conversation (after mount, so server and client HTML match)
  useEffect(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null") as Message[] | null;
      if (Array.isArray(saved) && saved.length > 0) {
        setMessages(saved);
        nextId.current = Math.max(...saved.map((m) => m.id)) + 1;
      }
    } catch {
      /* ignore unreadable storage */
    }
  }, []);

  useEffect(() => {
    // Nothing to save until the visitor has asked something (also avoids overwriting a
    // saved chat with the bare greeting before it has been restored)
    if (messages.length === 1 && messages[0] === GREETING) return;
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-40)));
    } catch {
      /* storage full or blocked: the chat still works, it just won't persist */
    }
  }, [messages]);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, typing, open]);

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

  const reply = useCallback((question: string, topicId?: TopicId) => {
    const text = question.trim().slice(0, MAX_INPUT);
    if (!text) return;
    const topic = topicId ? topicById(topicId) : matchTopic(text);
    setMessages((m) => [...m, { id: nextId.current++, role: "user", text }]);
    setTyping(true);
    // A short, length-aware pause so the answer feels considered rather than pasted
    const delay = 450 + Math.min(topic.answer.length * 2, 700);
    const timer = window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, role: "assistant", text: topic.answer, topic: topic.id }]);
      setTyping(false);
    }, delay);
    timers.current.push(timer);
  }, []);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (typing || !input.trim()) return;
    reply(input);
    setInput("");
  };

  const restart = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    setTyping(false);
    setMessages([GREETING]);
    nextId.current = 1;
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      /* ignore */
    }
    inputRef.current?.focus();
  };

  const startProject = useCallback(() => {
    setOpen(false);
    openProjectModal();
  }, []);

  const goToSection = (href: string) => {
    // On small screens the panel covers the page, so get it out of the way first
    if (window.innerWidth < 640) setOpen(false);
    document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const last = messages[messages.length - 1];
  const suggestions: TopicId[] =
    last.role !== "assistant"
      ? []
      : last.topic
        ? (topicById(last.topic).followUps ?? []).filter((id) => FOLLOW_UP_LABELS[id])
        : STARTER_TOPICS;

  const actionButton = (action: AssistantAction, key: string) => {
    const cls =
      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors";
    switch (action.type) {
      case "project":
        return (
          <button key={key} type="button" onClick={startProject} className={`${cls} border-accent bg-accent text-white hover:bg-[#ea6a0c]`}>
            {action.label} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      case "section":
        return (
          <button key={key} type="button" onClick={() => goToSection(action.href)} className={`${cls} border-line bg-surface text-ink hover:border-accent/50 hover:text-accent`}>
            {action.label} <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        );
      case "email":
        return (
          <a key={key} href={`mailto:${contactEmail}`} className={`${cls} border-line bg-surface text-ink hover:border-accent/50 hover:text-accent`}>
            <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {action.label}
          </a>
        );
      case "whatsapp":
        // Only offered when a WhatsApp number is configured (same rule as the contact section)
        if (!whatsappNumber) return null;
        return (
          <a
            key={key}
            href={whatsappUrl(whatsappNumber)}
            target="_blank"
            rel="noopener noreferrer"
            className={`${cls} border-[#25D366]/40 bg-[#25D366]/10 text-[#128c4a] hover:bg-[#25D366]/20 dark:text-[#4ade80]`}
          >
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" /> {action.label}
          </a>
        );
    }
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
            {messages.map((message) => {
              const actions = message.topic ? topicById(message.topic).actions ?? [] : [];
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
                  {actions.length > 0 && (
                    <div className="mt-2 flex max-w-[88%] flex-wrap gap-1.5">
                      {actions.map((a, i) => actionButton(a, `${message.id}-${i}`))}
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
            {!typing && suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1" aria-label="Suggested questions">
                {suggestions.map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => reply(FOLLOW_UP_LABELS[id] ?? id, id)}
                    className="rounded-full border border-brand/25 bg-canvas px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:border-accent/50 hover:text-accent dark:text-sky"
                  >
                    {FOLLOW_UP_LABELS[id] ?? id}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-line bg-canvas px-3 pb-3 pt-3">
            <form onSubmit={onSubmit} className="flex items-center gap-2">
              <label htmlFor="assistant-input" className="sr-only">
                Ask the assistant a question
              </label>
              <input
                ref={inputRef}
                id="assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                maxLength={MAX_INPUT}
                autoComplete="off"
                placeholder="Ask about services, pricing, timelines…"
                className="min-w-0 flex-1 rounded-xl border border-line bg-surface px-3.5 py-2.5 text-sm text-ink outline-none placeholder:text-muted/70 focus:border-sky focus:ring-4 focus:ring-[var(--ring)]"
              />
              <button
                type="submit"
                disabled={typing || !input.trim()}
                aria-label="Send"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-white transition-colors hover:bg-[#ea6a0c] disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            <button
              type="button"
              onClick={startProject}
              className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-semibold text-muted transition-colors hover:text-accent"
            >
              Ready to talk? Discuss your project <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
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
