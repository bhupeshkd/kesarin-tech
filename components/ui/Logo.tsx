type LogoProps = { className?: string };

/** Geometric "BT" monogram: hexagonal frame + interlocking B / T strokes with an orange AI node. */
export function LogoMark({ className = "h-9 w-9" }: LogoProps) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" fill="none">
      <path
        d="M20 2.5 35.2 11.25v17.5L20 37.5 4.8 28.75v-17.5L20 2.5Z"
        className="fill-navy dark:fill-[#0e172a] stroke-navy dark:stroke-[#38bdf8]"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* T */}
      <path d="M10.5 13h11M16 13v14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" />
      {/* B */}
      <path
        d="M21.5 13h4.25a3.25 3.25 0 0 1 0 6.5H21.5m0 0h4.75a3.75 3.75 0 0 1 0 7.5H21.5V13"
        className="stroke-[#7dd3fc] dark:stroke-[#38bdf8]"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="27" r="2.6" fill="#F97316" />
    </svg>
  );
}

export function Logo() {
  return (
    <a href="#top" className="group flex items-center gap-2.5" aria-label="BhuvTek Technologies — home">
      <LogoMark className="h-9 w-9 transition-transform duration-300 group-hover:rotate-[30deg]" />
      <span className="font-display text-[1.05rem] font-bold leading-none tracking-tight text-ink">
        BhuvTek <span className="text-muted font-semibold">Technologies</span>
      </span>
    </a>
  );
}
