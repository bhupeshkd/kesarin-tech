"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      className={`relative inline-flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-surface text-ink transition-colors hover:border-brand/40 hover:text-accent ${className}`}
    >
      {/* Icons are toggled by CSS (not state) so the server HTML is already correct — no hydration flicker */}
      <Sun className="h-[18px] w-[18px] hidden dark:block" aria-hidden="true" />
      <Moon className="h-[18px] w-[18px] block dark:hidden" aria-hidden="true" />
    </button>
  );
}
