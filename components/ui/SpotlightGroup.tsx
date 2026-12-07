"use client";

import { useRef, type ReactNode } from "react";

/**
 * One pointermove listener for a whole grid. It writes the cursor position into
 * --mx / --my on the hovered `.spotlight` card, which drives the CSS glow
 * (see globals.css). Cheap: no React state, no re-renders.
 */
export function SpotlightGroup({ children, className = "" }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const card = (e.target as HTMLElement).closest<HTMLElement>(".spotlight");
    if (!card || !ref.current?.contains(card)) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty("--mx", `${e.clientX - r.left}px`);
    card.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div ref={ref} onPointerMove={onPointerMove} className={className}>
      {children}
    </div>
  );
}
