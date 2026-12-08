"use client";

/**
 * Collapsible bottom-right "Kesarin AI Assistant" chat preview widget.
 * Quick-prompt chips return instant pre-programmed answers; a CTA jumps
 * to the inquiry form. Fully keyboard accessible.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Bot, MessageCircle, Minimize2, Send, X } from "lucide-react";
import { ASSISTANT_GREETING, ASSISTANT_PROMPTS } from "@/lib/site";

interface Message {
  id: number;
  role: "assistant" | "user";
  text: string;
}

let idCounter = 0;
const nextId = () => {
  idCounter += 1;
  return idCounter;
};

export default function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { id: nextId(), role: "assistant", text: ASSISTANT_GREETING },
  ]);
  const [usedPrompts, setUsedPrompts] = useState<string[]>([]);
  const [typing, setTyping] = useState(false);
  const timers = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, typing, open]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const ask = useCallback((chip: string, answer: string) => {
    setMessages((m) => [...m, { id: nextId(), role: "user", text: chip }]);
    setUsedPrompts((used) => (used.includes(chip) ? used : [...used, chip]));
    setTyping(true);
    const timer = window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId(), role: "assistant", text: answer }]);
      setTyping(false);
    }, 850);
    timers.current.push(timer);
  }, []);

  const goToForm = useCallback(() => {
    setOpen(false);
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <section
          aria-label="Kesarin Tech Assistant"
          className="animate-slide-up flex h-[min(540px,calc(100dvh-7rem))] w-[min(92vw,380px)] flex-col overflow-hidden rounded-3xl border border-line bg-canvas shadow-card"
        >
          <header className="flex items-center gap-3 bg-navy px-5 py-4 text-white dark:bg-surface-2">
            <span className="relative inline-flex h-10 w-10 items-center justify-center rounded-full bg-accent/20 text-accent">
              <Bot className="h-5 w-5" aria-hidden="true" />
              <span className="pulse-dot absolute -right-0.5 -top-0.5 inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 text-emerald-400" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-bold">Kesarin Tech Assistant</p>
              <p className="text-xs text-white/70 dark:text-muted">Quick answers, no sign-up</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close assistant"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-white"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-surface px-4 py-4" aria-live="polite">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <p
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    message.role === "user"
                      ? "rounded-br-md bg-accent text-white"
                      : "rounded-bl-md border border-line bg-canvas text-ink"
                  }`}
                >
                  {message.text}
                </p>
              </div>
            ))}
            {typing && (
              <div className="flex justify-start" aria-label="Assistant is typing">
                <span className="inline-flex items-center gap-1 rounded-2xl rounded-bl-md border border-line bg-canvas px-3.5 py-3">
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                  <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted" />
                </span>
              </div>
            )}
          </div>

          <div className="border-t border-line bg-canvas px-4 py-4">
            <div className="flex flex-wrap gap-2" aria-label="Quick questions">
              {ASSISTANT_PROMPTS.filter((p) => !usedPrompts.includes(p.chip)).map((prompt) => (
                <button
                  key={prompt.chip}
                  type="button"
                  disabled={typing}
                  onClick={() => ask(prompt.chip, prompt.answer)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-brand transition-colors hover:border-accent/50 hover:text-accent disabled:cursor-not-allowed disabled:opacity-50 dark:text-sky"
                >
                  <Send className="h-3 w-3" aria-hidden="true" />
                  {prompt.chip}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={goToForm}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-all hover:bg-[#ea6a0c]"
            >
              Start your project inquiry <ArrowRight className="h-4 w-4" aria-hidden="true" />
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
            <span className="pulse-dot absolute -right-1.5 -top-1.5 inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 text-emerald-400" />
          </span>
        )}
        <span className="hidden sm:inline">{open ? "Close" : "Kesarin Tech Assistant"}</span>
      </button>
    </div>
  );
}
