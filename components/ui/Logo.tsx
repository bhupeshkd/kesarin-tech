type LogoProps = { className?: string };

/** Geometric "KT" monogram: hexagonal frame + interlocking K / T strokes with an orange AI node. */
export function LogoMark({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <path
        d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5L20 2.5Z"
        className="fill-navy dark:fill-[#0e172a] stroke-navy dark:stroke-[#38bdf8]"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* K */}
      <path d="M11 13v14m1.5-13.5 8.5 6.5M13.4 20.8l8.1 6.2" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      {/* T */}
      <path d="M20.5 13h10m-5 0v14" className="stroke-[#7dd3fc] dark:stroke-[#38bdf8]" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="21" cy="27" r="2.6" fill="#F97316" />
    </svg>
  );
}

export function Logo() {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="Kesarin Tech — home">
      <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[30deg]" />
      <span className="font-display text-[1.05rem] font-bold leading-none tracking-tight text-ink">
        Kesarin <span className="text-muted font-semibold">Tech</span>
      </span>
    </a>
  );
}
