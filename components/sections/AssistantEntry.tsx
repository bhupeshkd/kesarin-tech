"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { MessageCircle } from "lucide-react";
import type { ComponentType } from "react";
import { OPEN_ASSISTANT_EVENT } from "@/lib/project-events";

/**
 * Lazy entry for the floating assistant.
 *
 * The full widget (flow engine + Supabase persistence) is ~100 KB of JS most
 * visitors never open, so it is code-split with `next/dynamic` and only
 * mounted on interaction (FAB click/hover/focus) or a `data-open-assistant`
 * trigger. Until then this placeholder renders a button identical to the
 * widget's own closed state — including the mobile (icon-only) presentation —
 * so there is no visual or layout change. After it mounts, the widget owns
 * the (pixel-identical) FAB itself.
 */

type AssistantWidgetProps = { contactEmail: string; whatsappNumber?: string };

/** Shared loader: lets hover/focus preload the chunk that a click will mount. */
const loadAssistant = () => import("./AssistantWidget");
type AssistantWidgetFullProps = AssistantWidgetProps & { initialOpen?: boolean };
const AssistantWidget = dynamic(loadAssistant, { ssr: false }) as unknown as ComponentType<AssistantWidgetFullProps>;

export default function AssistantEntry(props: AssistantWidgetProps) {
  const [mounted, setMounted] = useState(false);
  const [intentOpen, setIntentOpen] = useState(false);

  // Triggers elsewhere on the page (e.g. the "Try the assistant" card button)
  // open the chat: mount the widget and open it.
  useEffect(() => {
    const onOpen = () => {
      setMounted(true);
      setIntentOpen(true);
    };
    const onClick = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-assistant]")) onOpen();
    };
    window.addEventListener(OPEN_ASSISTANT_EVENT, onOpen);
    document.addEventListener("click", onClick);
    return () => {
      window.removeEventListener(OPEN_ASSISTANT_EVENT, onOpen);
      document.removeEventListener("click", onClick);
    };
  }, []);

  if (mounted) return <AssistantWidget {...props} initialOpen={intentOpen} />;

  return (
    <div className="fixed bottom-4 right-4 z-[60] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      <button
        type="button"
        aria-label="Open Kesarin Tech Assistant"
        onPointerEnter={() => void loadAssistant()}
        onFocus={() => void loadAssistant()}
        onClick={() => {
          setIntentOpen(true);
          setMounted(true);
        }}
        className="group inline-flex items-center gap-2.5 rounded-full bg-navy py-3 pl-4 pr-5 text-sm font-semibold text-white shadow-card transition-all hover:-translate-y-0.5 hover:bg-[#143757] dark:bg-accent dark:text-accent-ink dark:hover:bg-[#ea6a0c]"
      >
        <span className="relative">
          <MessageCircle className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="hidden sm:inline">Kesarin Tech Assistant</span>
      </button>
    </div>
  );
}
