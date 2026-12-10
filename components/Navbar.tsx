"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { NAV_LINKS } from "@/lib/site";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const progressRef = useRef<HTMLDivElement>(null);
  // Return keyboard focus to the menu button when the drawer closes.
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenu = () => {
    setOpen(false);
    menuButtonRef.current?.focus();
  };

  // Header state + reading-progress bar (progress is written straight to the DOM, no re-render)
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const y = window.scrollY;
        setScrolled(y > 8);
        const max = document.documentElement.scrollHeight - window.innerHeight;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Scroll-spy: highlight the nav link of the section in the middle band of the viewport.
  // Every section is observed, so sections without a nav link (tech stack, FAQ…) clear
  // the highlight instead of leaving a stale one.
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>("#top, main section[id]"));
    if (!sections.length) return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(`#${e.target.id}`);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Lock body scroll + close on Escape while the drawer is open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-xl ${
        scrolled ? "border-line bg-canvas/80" : "border-transparent bg-canvas/60"
      }`}
    >
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between gap-6 px-5 sm:px-8" aria-label="Primary">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                aria-current={active === l.href ? "location" : undefined}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors hover:bg-surface hover:text-ink ${
                  active === l.href ? "text-ink" : "text-muted"
                }`}
              >
                {l.label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-3.5 -bottom-[13px] h-0.5 rounded-full bg-accent transition-opacity duration-300 ${
                    active === l.href ? "opacity-100" : "opacity-0"
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          <ThemeToggle />
          <a
            href="#contact"
            data-open-project
            className="inline-flex items-center gap-2 rounded-xl bg-navy px-4.5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:-translate-y-px hover:bg-[#143757] dark:bg-accent dark:text-accent-ink dark:hover:bg-[#ea6a0c]"
          >
            Let&apos;s Build Something <ArrowRight className="h-4 w-4" />
          </a>
        </div>

        <div className="flex items-center gap-2 lg:hidden">
          <ThemeToggle />
          <button
            type="button"
            ref={menuButtonRef}
            onClick={() => setOpen(true)}
            aria-label="Open menu"
            aria-expanded={open}
            aria-controls="mobile-drawer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </nav>
      <div
        ref={progressRef}
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-px h-[2px] origin-left scale-x-0 bg-gradient-to-r from-sky via-accent to-accent"
      />
    </header>

      {/* Mobile drawer — rendered outside <header> because backdrop-filter would trap position:fixed.
          z-[70] keeps it above the floating assistant button (z-[60]) so nothing covers its CTA. */}
      <div
        className={`fixed inset-0 z-[70] lg:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`}
        aria-hidden={!open}
        // inert (React 19 boolean-attr support): a closed drawer must not be
        // keyboard-focusable or AT-visible. Cast needed on older @types/react.
        {...({ inert: !open } as Record<string, unknown>)}
      >
        <div
          onClick={closeMenu}
          className={`absolute inset-0 bg-slate-950/40 backdrop-blur-sm transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="mobile-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col border-l border-line bg-canvas p-6 shadow-2xl transition-transform duration-300 ${
            open ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close menu"
              className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line text-ink"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <ul className="mt-8 space-y-1">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-4 py-3 text-base font-medium text-ink hover:bg-surface"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-between rounded-xl border border-line bg-surface px-4 py-3">
            <span className="text-sm font-medium text-muted">Appearance</span>
            <ThemeToggle />
          </div>
          <a
            href="#contact"
            data-open-project
            onClick={() => setOpen(false)}
            className="mt-auto inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-5 py-3.5 text-sm font-semibold text-white"
          >
            Let&apos;s Build Something <ArrowRight className="h-4 w-4" />
          </a>
        </aside>
      </div>
    </>
  );
}
