"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { OPEN_PROJECT_EVENT, PRESELECT_SERVICE_EVENT } from "@/lib/project-events";
import { ProjectInquiryForm } from "@/components/ProjectInquiryForm";

const OPEN_EVENT = OPEN_PROJECT_EVENT;

/** Dispatch the preselected service to every mounted inquiry form (modal + section). */
export function preselectService(service: string | null | undefined) {
  const value = (service ?? "").trim();
  if (!value) return;
  window.dispatchEvent(new CustomEvent(PRESELECT_SERVICE_EVENT, { detail: value }));
}

/** (Re-exported for existing imports; canonical home is lib/project-events.) */
export { OPEN_PROJECT_EVENT } from "@/lib/project-events";

/**
 * Popup version of the project inquiry form. Mount it once per page. Any link or button
 * with a `data-open-project` attribute opens it instead of following its href, so server
 * components only add the attribute, and the href (e.g. "#contact") still works without JS.
 * A `data-service` attribute on the trigger preselects that service in the form.
 */
export function ProjectModal({ contactEmail }: { contactEmail: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  // Bumped on each open after a finished inquiry, so the popup starts with a fresh form.
  const [formKey, setFormKey] = useState(0);
  const sentRef = useRef(false);

  const open = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    if (sentRef.current) {
      sentRef.current = false;
      setFormKey((k) => k + 1);
    }
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
  }, []);

  // Service CTAs preselect their service before opening: the event reaches
  // every mounted form (modal + section), so whichever the visitor sees is set.
  const openWithService = useCallback((service: string | null) => {
    preselectService(service);
    open();
  }, [open]);

  // Restore page scrolling. Called directly as well as from the dialog's close/cancel events,
  // because Chrome does not always fire "close" when the dialog is closed from script.
  const unlockScroll = useCallback(() => {
    document.documentElement.style.overflow = "";
  }, []);

  const close = useCallback(() => {
    dialogRef.current?.close();
    unlockScroll();
  }, [unlockScroll]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const trigger = (e.target as Element | null)?.closest?.("[data-open-project]");
      if (!trigger) return;
      e.preventDefault();
      openWithService(trigger.getAttribute("data-service"));
    };
    document.addEventListener("click", onClick);
    window.addEventListener(OPEN_EVENT, open);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener(OPEN_EVENT, open);
    };
  }, [openWithService]);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="project-modal-title"
      onClose={unlockScroll}
      onCancel={unlockScroll}
      // Clicking the dimmed backdrop (the dialog element itself, outside the panel) closes it
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(calc(100vw-2rem),720px)] overflow-y-auto rounded-3xl border border-line bg-surface p-0 text-ink shadow-2xl backdrop:bg-slate-950/60 backdrop:backdrop-blur-sm open:animate-slide-up"
    >
      <div className="p-6 sm:p-9">
        <div className="mb-7 flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-accent">Project Discovery</p>
            <h2 id="project-modal-title" className="mt-2 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Let&apos;s Build Something
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Have an idea? Share a few details about what you&apos;re trying to build — we&apos;ll reply personally
              within 1–2 business days.
            </p>
          </div>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-line bg-canvas text-muted transition-colors hover:border-brand/50 hover:text-ink"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <ProjectInquiryForm
          key={formKey}
          contactEmail={contactEmail}
          idPrefix="modal"
          onClose={() => {
            sentRef.current = true;
            close();
          }}
        />
      </div>
    </dialog>
  );
}
