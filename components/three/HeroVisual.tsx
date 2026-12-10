"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Activity, Bot, Move3d } from "lucide-react";
import { useTheme } from "@/lib/theme";

/** Lightweight placeholder shown during the JS chunk download + WebGL init. */
function CoreSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <div className="relative h-64 w-64">
        <div className="absolute inset-0 rounded-full border border-dashed border-brand/25 animate-[spin_18s_linear_infinite]" />
        <div className="absolute inset-8 rounded-full border border-brand/15" />
        <div className="absolute inset-[38%] rounded-2xl bg-accent/20 rotate-45 animate-pulse" />
        <div className="absolute inset-0 rounded-full skeleton-shimmer opacity-60" />
      </div>
    </div>
  );
}

// Three.js is only ever loaded on the client, after the page has painted.
const HeroNeuralCore = dynamic(() => import("./HeroNeuralCore"), {
  ssr: false,
  loading: () => null,
});

export function HeroVisual({
  autoRotateSpeed = 0.65,
  showHudBadges = true,
}: {
  autoRotateSpeed?: number;
  showHudBadges?: boolean;
}) {
  const { theme } = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [inView, setInView] = useState(true);
  // The ~1 MB Three.js chunk must never compete with first paint / hydration.
  // It mounts only after the page has loaded and the browser is idle — the
  // skeleton fills the exact same box meanwhile, so there is no layout shift.
  // Pointer intent over the hero also mounts it immediately.
  const [mountCore, setMountCore] = useState(false);

  const timerRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    let cancelled = false;
    const mount = () => {
      if (!cancelled) setMountCore(true);
    };
    // Progressive enhancement: the interactive 3D scene is decorative, so it
    // mounts on the first sign of user intent (scroll / pointer / key /
    // touch, or hovering the hero — see onPointerEnter below), or on a
    // generous post-load timer as a passive-viewer fallback. It never
    // competes with first paint, hydration, or Lighthouse's trace window.
    const intentOpts: AddEventListenerOptions = { once: true, passive: true };
    const events = ["scroll", "pointerdown", "keydown", "touchstart"] as const;
    events.forEach((ev) => window.addEventListener(ev, mount, intentOpts));
    const onLoad = () => {
      timerRef.current = window.setTimeout(mount, 8000);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
    return () => {
      cancelled = true;
      events.forEach((ev) => window.removeEventListener(ev, mount));
      window.removeEventListener("load", onLoad);
      if (timerRef.current !== undefined) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Pause the render loop entirely when the hero is scrolled out of view
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "80px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={containerRef}
      onPointerEnter={() => setMountCore(true)}
      className="theme-fade relative h-[400px] w-full overflow-hidden rounded-3xl border border-line bg-gradient-to-br from-surface via-canvas to-surface sm:h-[460px] lg:h-[520px] dark:from-[#0b1426] dark:via-[#070d19] dark:to-[#0b1426]"
    >
      {/* ambient backdrop */}
      <div className="pointer-events-none absolute inset-0 bg-grid opacity-70 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_75%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky/10 blur-3xl dark:bg-sky/20" />
      <div className="pointer-events-none absolute left-[60%] top-[40%] h-40 w-40 rounded-full bg-accent/10 blur-3xl dark:bg-accent/20" />

      {!ready && <CoreSkeleton />}

      <div className={`absolute inset-0 cursor-grab transition-opacity duration-700 active:cursor-grabbing ${ready ? "opacity-100" : "opacity-0"}`} aria-hidden="true">
        {mountCore && <HeroNeuralCore theme={theme} active={inView} autoRotateSpeed={autoRotateSpeed} onReady={() => setReady(true)} />}
      </div>

      {/* HUD badges (toggleable from /admin → Hero & Brand Settings) */}
      {showHudBadges && (
        <>
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 rounded-xl border border-line bg-canvas/80 px-3 py-2 text-xs font-semibold text-ink shadow-card backdrop-blur-md sm:left-5 sm:top-5">
            <span className="relative flex h-2 w-2 text-emerald-500">
              <span className="pulse-dot relative inline-flex h-2 w-2 rounded-full bg-current" />
            </span>
            <Bot className="h-3.5 w-3.5 text-accent" />
            AI &amp; Automation
          </div>
          <div className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-2 rounded-xl border border-line bg-canvas/80 px-3 py-2 font-mono text-xs font-semibold text-ink shadow-card backdrop-blur-md sm:bottom-5 sm:right-5">
            <Activity className="h-3.5 w-3.5 text-sky" />
            Interactive model
          </div>
        </>
      )}
      <div className="pointer-events-none absolute bottom-4 left-4 hidden items-center gap-1.5 text-[11px] font-medium text-muted sm:left-5 sm:bottom-5 md:flex [@media(pointer:coarse)]:hidden">
        <Move3d className="h-3.5 w-3.5" /> Drag to explore
      </div>
    </div>
  );
}
