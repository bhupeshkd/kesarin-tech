"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useTransition, type ComponentType } from "react";
import { OPEN_PROJECT_EVENT, PRESELECT_SERVICE_EVENT } from "@/lib/project-events";

/**
 * Lazy entry for the project inquiry popup.
 *
 * Only this ~tiny listener is on the initial page. The form + Supabase client
 * (~40 KB) load on first intent — a click on any `[data-open-project]`
 * trigger, hover/focus on the navbar CTA, or the assistant's "use the
 * enquiry form" action (the `kesarin:open-project` event). Service
 * preselection dispatched before the form mounts is buffered and replayed
 * once it has, so "Discuss This Service" still preselects correctly.
 */

type ProjectModalProps = { contactEmail: string };

/** Shared loader: hovering/focusing a trigger preloads the chunk. */
const loadModal = () => import("./ProjectModal").then((m) => m.ProjectModal);
const ProjectModal = dynamic(loadModal, { ssr: false }) as unknown as ComponentType<ProjectModalProps>;

export default function ProjectModalEntry(props: ProjectModalProps) {
  const [mounted, setMounted] = useState(false);
  const [pendingOpen, setPendingOpen] = useState(false);
  const [, startTransition] = useTransition();

  useEffect(() => {
    const mountAndOpen = () => {
      setPendingOpen(true);
      startTransition(() => setMounted(true));
    };
    const onOpen = () => mountAndOpen();

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const trigger = (e.target as Element | null)?.closest?.("[data-open-project], [data-service]");
      if (!trigger) return;
      // A service CTA ("Discuss This Service") preselects the service and
      // navigates to #contact without opening the popup — only load the
      // modal for true open-project triggers, mirroring ProjectModal's own
      // click behaviour.
      if (trigger.hasAttribute("data-open-project")) {
        // Mirror ProjectModal's own handler: the popup replaces the anchor jump.
        e.preventDefault();
        mountAndOpen();
      }
    };

    // Hover/focus preload: download the chunk before the click lands.
    const preload = () => void loadModal();
    const onOver = (e: MouseEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-project]")) preload();
    };
    const onFocusIn = (e: FocusEvent) => {
      if ((e.target as Element | null)?.closest?.("[data-open-project]")) preload();
    };

    document.addEventListener("click", onClick);
    document.addEventListener("mouseover", onOver);
    document.addEventListener("focusin", onFocusIn);
    window.addEventListener(OPEN_PROJECT_EVENT, onOpen);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("mouseover", onOver);
      document.removeEventListener("focusin", onFocusIn);
      window.removeEventListener(OPEN_PROJECT_EVENT, onOpen);
    };
  }, []);

  // Once the modal chunk is in the DOM, open it (and replay any buffered
  // service preselection) so the click that triggered the load still opens
  // the popup with the service chosen.
  useEffect(() => {
    if (!mounted || !pendingOpen) return;
    const tick = () => {
      const dialog = document.querySelector<HTMLDialogElement>("dialog[aria-labelledby='project-modal-title']");
      if (!dialog) return false;
      // Replay preselection captured before the form mounted.
      const buffered = (window as unknown as { __kesarinBufferedService?: string | null }).__kesarinBufferedService;
      if (buffered) {
        window.dispatchEvent(new CustomEvent(PRESELECT_SERVICE_EVENT, { detail: buffered }));
        (window as unknown as { __kesarinBufferedService?: string | null }).__kesarinBufferedService = null;
      }
      if (!dialog.open) {
        window.dispatchEvent(new Event(OPEN_PROJECT_EVENT));
        setPendingOpen(false);
      }
      return true;
    };
    if (tick()) return;
    const id = window.setInterval(() => {
      if (tick()) window.clearInterval(id);
    }, 50);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mounted, pendingOpen]);

  // Buffer preselections that arrive before the modal/form exists.
  useEffect(() => {
    const onPreselect = (e: Event) => {
      const service = (e as CustomEvent<string>).detail?.trim();
      if (!service) return;
      const formMounted = document.querySelector("form[aria-busy]");
      if (!formMounted) {
        (window as unknown as { __kesarinBufferedService?: string | null }).__kesarinBufferedService = service;
      }
    };
    window.addEventListener(PRESELECT_SERVICE_EVENT, onPreselect);
    return () => window.removeEventListener(PRESELECT_SERVICE_EVENT, onPreselect);
  }, []);

  return mounted ? <ProjectModal {...props} /> : null;
}
