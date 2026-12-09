import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const fadeX = "[mask-image:linear-gradient(to_right,transparent,black_18%,black_82%,transparent)]";
const fadeY = "[mask-image:linear-gradient(to_bottom,transparent,black_18%,black_82%,transparent)]";

// Kept next to the component (not in globals.css) so the animation never depends on a separate stylesheet build.
const KEYFRAMES = `
@keyframes frame-draw-x { from { scale: 0 1 } }
@keyframes frame-draw-y { from { scale: 1 0 } }
@keyframes frame-sweep-x { from { background-position: -260px 0 } to { background-position: calc(100% + 260px) 0 } }
@keyframes frame-sweep-x-rev { from { background-position: calc(100% + 260px) 0 } to { background-position: -260px 0 } }
@keyframes frame-sweep-y { from { background-position: 0 -260px } to { background-position: 0 calc(100% + 260px) } }
@keyframes frame-sweep-y-rev { from { background-position: 0 calc(100% + 260px) } to { background-position: 0 -260px } }
@media (prefers-reduced-motion: reduce) { [data-frame-line], [data-frame-line] > span { animation: none !important } }
`;

function Plus({ className, delay }: { className: string; delay: string }) {
  return (
    <span
      aria-hidden="true"
      style={{ animationDelay: delay }}
      className={cn("absolute size-[17px] animate-[fade_700ms_ease-out_backwards] text-fg-subtle", className)}
    >
      <span className="absolute left-0 top-1/2 h-px w-full -translate-y-1/2 bg-current" />
      <span className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-current" />
    </span>
  );
}

type LineProps = {
  axis: "x" | "y";
  /** Which end of the line the pulse travels toward. */
  reverse?: boolean;
  className: string;
  /** Seconds each sweep takes, and how long to wait before the first one. */
  duration: number;
  delay: number;
};

function Line({ axis, reverse, className, duration, delay }: LineProps) {
  const horizontal = axis === "x";
  const sweep = `frame-sweep-${axis}${reverse ? "-rev" : ""}`;
  return (
    <span
      data-frame-line=""
      className={cn("absolute bg-line-strong/70", horizontal ? "h-px w-[320vw]" : "h-[320vh] w-px", horizontal ? fadeX : fadeY, className)}
      style={{ animation: `frame-draw-${axis} 1100ms cubic-bezier(0.2, 0.8, 0.2, 1) backwards` }}
    >
      <span
        className="absolute inset-0"
        style={{
          backgroundRepeat: "no-repeat",
          backgroundImage: `linear-gradient(${horizontal ? "90deg" : "180deg"}, transparent, var(--accent) 55%, transparent)`,
          backgroundSize: horizontal ? "260px 100%" : "100% 260px",
          animation: `${sweep} ${duration}s cubic-bezier(0.45, 0, 0.55, 1) ${delay}s infinite`,
        }}
      />
    </span>
  );
}

/**
 * Centers a card and extends four hairlines from its edges to the edges of the
 * viewport, with crosshair marks at the corners. The lines draw in on load and
 * a light pulse travels along each one. Parent must clip overflow.
 */
export function LineFrame({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("relative w-full", className)}>
      <style>{KEYFRAMES}</style>
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <Line axis="x" className="left-1/2 top-0 -translate-x-1/2" duration={7} delay={1.6} />
        <Line axis="x" reverse className="bottom-0 left-1/2 -translate-x-1/2" duration={8} delay={3.4} />
        <Line axis="y" reverse className="left-0 top-1/2 -translate-y-1/2" duration={7.5} delay={2.4} />
        <Line axis="y" className="right-0 top-1/2 -translate-y-1/2" duration={6.5} delay={4.2} />
        <Plus className="-left-2 -top-2" delay="500ms" />
        <Plus className="-right-2 -top-2" delay="620ms" />
        <Plus className="-bottom-2 -left-2" delay="740ms" />
        <Plus className="-bottom-2 -right-2" delay="860ms" />
      </div>
      {children}
    </div>
  );
}
