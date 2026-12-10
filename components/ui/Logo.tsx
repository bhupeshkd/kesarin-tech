import Image from "next/image";
import markLight from "@/public/brand/kesarin-mark-light.webp";
import markDark from "@/public/brand/kesarin-mark-dark.webp";
import logoLight from "@/public/brand/kesarin-logo-light.webp";
import logoDark from "@/public/brand/kesarin-logo-dark.webp";

type LogoMarkProps = { className?: string };

/**
 * The lion-K emblem from the official logo artwork. Both theme variants are rendered and
 * CSS shows the one matching the active theme (`.dark` on <html>), so there is no flash
 * on toggle. `sizes` caps the downloaded variant to what the mark actually displays
 * (~48px tall) instead of the full-resolution source.
 */
export function LogoMark({ className = "h-10 w-auto" }: LogoMarkProps) {
  return (
    <>
      <Image src={markLight} alt="" aria-hidden="true" sizes="64px" className={`${className} dark:hidden`} />
      <Image src={markDark} alt="" aria-hidden="true" sizes="64px" className={`${className} hidden dark:block`} />
    </>
  );
}

/** Full stacked logo (emblem + wordmark) exactly as supplied. */
export function LogoFull({ className = "h-32 w-auto" }: LogoMarkProps) {
  return (
    <>
      <Image src={logoLight} alt="Kesarin Tech" sizes="160px" className={`${className} dark:hidden`} />
      <Image src={logoDark} alt="Kesarin Tech" sizes="160px" className={`${className} hidden dark:block`} />
    </>
  );
}

type LogoProps = { variant?: "lockup" | "full"; href?: string };

/**
 * Brand link. "lockup" (default) is the compact horizontal form for headers: the emblem
 * beside the wordmark set in the logo's own colours. "full" is the original stacked logo.
 */
export function Logo({ variant = "lockup", href = "#top" }: LogoProps) {
  if (variant === "full") {
    return (
      <a href={href} className="logo-fade inline-block" aria-label="Kesarin Tech — home">
        <LogoFull />
      </a>
    );
  }
  return (
    <a href={href} className="group flex items-center gap-2">
      <span className="logo-fade">
        <LogoMark className="h-12 w-auto transition-transform duration-300 group-hover:scale-105" />
      </span>
      {/* Visible wordmark — it IS the link's accessible name (label-in-name
          holds trivially), and the sr-only suffix adds the "home" context
          sighted users infer from a logo link. */}
      <span className="flex flex-col items-center font-wordmark leading-none">
        <span className="text-[0.55rem] font-bold tracking-[0.2em] text-[#0c1b33] dark:text-white">THE</span>
        <span className="mt-0.5 text-[1.3rem] font-extrabold tracking-tight text-[#0c1b33] dark:text-white">KESARIN</span>
        <span className="mt-0.5 text-[0.68rem] font-bold tracking-[0.42em] pl-[0.42em] text-[#f46b18]">TECH</span>
      </span>
      <span className="sr-only">Kesarin Tech home</span>
    </a>
  );
}
