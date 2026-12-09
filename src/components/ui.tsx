import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { SenCharacter } from "./sen-character";
import Image from "next/image";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Icon({
  icon,
  size = 18,
  strokeWidth = 1.6,
  className,
  draw = false,
}: {
  icon: IconSvgElement;
  size?: number;
  strokeWidth?: number;
  className?: string;
  draw?: boolean;
}) {
  return (
    <HugeiconsIcon
      icon={draw ? withPathLength(icon) : icon}
      size={size}
      strokeWidth={strokeWidth}
      color="currentColor"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", draw && "icon-draw", className)}
    />
  );
}

const drawCache = new WeakMap<IconSvgElement, IconSvgElement>();

// Normalising every stroke to length 1 lets CSS animate any icon drawing itself in.
function withPathLength(icon: IconSvgElement) {
  let out = drawCache.get(icon);
  if (!out) {
    out = icon.map(([tag, attrs]) => [tag, { ...attrs, pathLength: 1 }] as const);
    drawCache.set(icon, out);
  }
  return out;
}

export function LogoMark({ size = 28 }: { size?: number }) {
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.68, borderRadius: size * 0.28 }}
      className="relative grid shrink-0 place-items-center bg-[#00a3ff] font-sans font-bold leading-none tracking-[-0.04em] text-white"
    >
      S
    </span>
  );
}

export const ASSISTANT_NAME = "Sen";

const SEAL = "M12.00 1.80L14.30 3.40L17.10 3.17L18.29 5.71L20.83 6.90L20.60 9.70L22.20 12.00L20.60 14.30L20.83 17.10L18.29 18.29L17.10 20.83L14.30 20.60L12.00 22.20L9.70 20.60L6.90 20.83L5.71 18.29L3.17 17.10L3.40 14.30L1.80 12.00L3.40 9.70L3.17 6.90L5.71 5.71L6.90 3.17L9.70 3.40Z";

export function VerifiedBadge({ size = 18, label = "Verified" }: { size?: number; label?: string }) {
  return (
    <span title={label} className="inline-grid shrink-0 place-items-center">
      <svg width={size} height={size} viewBox="0 0 24 24" role="img" aria-label={label}>
        <path d={SEAL} className="fill-accent stroke-accent" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M8.2 12.3l2.5 2.5 5.1-5.3" fill="none" stroke="white" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}

export function SenMark({ size = 32, thinking = false }: { size?: number; thinking?: boolean }) {
  return <SenCharacter size={size} mood="focus" thinking={thinking} />;
}

export function Kbd({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <kbd
      className={cn(
        "inline-flex h-5 min-w-5 items-center justify-center rounded-[5px] border border-line bg-panel px-1 font-sans text-[11px] font-medium text-fg-subtle shadow-[0_1px_0_var(--line)]",
        className,
      )}
    >
      {children}
    </kbd>
  );
}

export function Avatar({ initials, src, size = 32 }: { initials: string; src?: string; size?: number }) {
  if (src) {
    return (
      <Image
        src={src}
        alt=""
        width={size}
        height={size}
        sizes={`${size}px`}
        className="shrink-0 rounded-full object-cover shadow-[0_0_0_1px_var(--line)]"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className="grid shrink-0 place-items-center rounded-full bg-accent-soft font-semibold tracking-[-0.01em] text-accent-fg"
    >
      {initials}
    </span>
  );
}

export function Tip({ label, hint }: { label: string; hint?: string }) {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-full top-1/2 z-50 ml-3 hidden -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-md bg-fg px-2 py-1 text-[12px] font-medium text-panel shadow-pop collapsed:group-hover:flex collapsed:group-focus-visible:flex"
    >
      {label}
      {hint && <span className="font-mono text-[10.5px] uppercase tracking-wider opacity-60">{hint}</span>}
    </span>
  );
}

export function Separator() {
  return <div role="separator" className="-mx-1.5 my-1.5 h-px bg-line" />;
}

export const iconButton =
  "inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-hover hover:text-fg aria-expanded:bg-hover aria-expanded:text-fg";

export const popoverPanel =
  "absolute z-50 rounded-xl border border-line bg-elevated p-1.5 shadow-pop animate-pop";

export const menuItem =
  "flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13.5px] text-fg-muted transition-colors hover:bg-hover hover:text-fg focus-visible:bg-hover focus-visible:text-fg focus-visible:outline-none";
