import Image from "next/image";
import markLight from "@/public/brand/kesarin-mark-light.webp";
import markDark from "@/public/brand/kesarin-mark-dark.webp";
import logoLight from "@/public/brand/kesarin-logo-light.webp";
import logoDark from "@/public/brand/kesarin-logo-dark.webp";

type LogoMarkProps = { className?: string };

/**
 * The lion-K emblem from the official logo artwork. Both theme variants are rendered and
 * CSS shows the one matching the active theme (`.dark` on <html>), so there is no flash
 * on toggle. Lazy loading means a hidden variant is never fetched.
 */
export function LogoMark({ className = "h-10 w-auto" }: LogoMarkProps) {
  return (
    <>
      <Image src={markLight} alt="" aria-hidden="true" className={`${className} dark:hidden`} />
      <Image src={markDark} alt="" aria-hidden="true" className={`${className} hidden dark:block`} />
    </>
  );
}

/** Full stacked logo (emblem + "The Kesarin Tech" wordmark) exactly as supplied. */
export function LogoFull({ className = "h-32 w-auto" }: LogoMarkProps) {
  return (
    <>
      <Image src={logoLight} alt="The Kesarin Tech" className={`${className} dark:hidden`} />
      <Image src={logoDark} alt="The Kesarin Tech" className={`${className} hidden dark:block`} />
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
      <a href={href} className="logo-fade inline-block" aria-label="The Kesarin Tech — home">
        <LogoFull />
      </a>
    );
  }
  return (
    <a href={href} className="group flex items-center gap-2" aria-label="The Kesarin Tech — home">
      <span className="logo-fade">
        <LogoMark className="h-12 w-auto transition-transform duration-300 group-hover:scale-105" />
      </span>
      <span className="flex flex-col items-center font-wordmark leading-none" aria-hidden="true">
        <span className="text-[0.55rem] font-bold tracking-[0.2em] text-[#0c1b33] dark:text-white">THE</span>
        <span className="mt-0.5 text-[1.3rem] font-extrabold tracking-tight text-[#0c1b33] dark:text-white">KESARIN</span>
        <span className="mt-0.5 text-[0.68rem] font-bold tracking-[0.42em] pl-[0.42em] text-[#f46b18]">TECH</span>
      </span>
    </a>
  );
}
