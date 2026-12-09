import { useId, type ReactNode } from "react";

export type BadgeKind = "ember" | "blaze" | "comet" | "crown" | "diamond";
export type BadgeState = "earned" | "next" | "locked";

// rim = metallic edge (light to dark), face = main body
const PAL: Record<BadgeKind, { rim: [string, string]; face: [string, string]; glow: string }> = {
  ember: { rim: ["#fef3c7", "#92400e"], face: ["#fcd34d", "#d97706"], glow: "#f59e0b" },
  blaze: { rim: ["#fed7aa", "#7f1d1d"], face: ["#fb923c", "#b91c1c"], glow: "#ef4444" },
  comet: { rim: ["#fef9c3", "#854d0e"], face: ["#fde047", "#ca8a04"], glow: "#eab308" },
  crown: { rim: ["#f3e8ff", "#581c87"], face: ["#c084fc", "#7e22ce"], glow: "#a855f7" },
  diamond: { rim: ["#ecfeff", "#075985"], face: ["#67e8f9", "#0369a1"], glow: "#06b6d4" },
};

const CENTER: Record<BadgeKind, [number, number]> = { ember: [32, 29], blaze: [32, 32], comet: [32, 32], crown: [32, 32], diamond: [32, 34] };

const FLAME = "M12.3 2.3c.7 3.4 5.2 5 5.2 10a5.5 5.5 0 0 1-11 0c0-2.2 1.2-3.5 2.2-4.5.3 1.4 1 2.2 1.9 2.4-.4-2.8.4-5.3 1.7-7.9Z";
const BLAZE = "M32 4 53 12v19c0 14-9.5 23-21 29C20.5 54 11 45 11 31V12Z";
const DIAMOND = "M19 10h26l13 15L32 58 6 25Z";
const r2 = (v: number) => Math.round(v * 100) / 100;

const polar = (cx: number, cy: number, r: number, i: number, n: number) => {
  const a = (i * 2 * Math.PI) / n - Math.PI / 2;
  return `${r2(cx + r * Math.cos(a))},${r2(cy + r * Math.sin(a))}`;
};
const starPts = (cx: number, cy: number, outer: number, inner: number, points: number) =>
  Array.from({ length: points * 2 }, (_, i) => polar(cx, cy, i % 2 === 0 ? outer : inner, i, points * 2)).join(" ");
const COMET = starPts(32, 32, 29, 23, 12);

function Shape({ kind, ...p }: { kind: BadgeKind } & Record<string, unknown>) {
  if (kind === "ember") return <circle cx="32" cy="29" r="25" {...p} />;
  if (kind === "blaze") return <path d={BLAZE} {...p} />;
  if (kind === "comet") return <polygon points={COMET} {...p} />;
  if (kind === "crown") return <circle cx="32" cy="32" r="28" {...p} />;
  return <path d={DIAMOND} {...p} />;
}

export function StreakBadge({ kind, state, size = 60 }: { kind: BadgeKind; state: BadgeState; size?: number }) {
  const id = useId();
  const pal = PAL[kind];
  const earned = state === "earned";
  const next = state === "next";
  const [cx, cy] = CENTER[kind];
  const ink = earned ? "#ffffff" : next ? "#f59e0b" : "var(--fg-subtle)";
  const op = earned ? 1 : next ? 0.95 : 0.6;
  const inset = `translate(${cx} ${cy}) scale(0.855) translate(${-cx} ${-cy})`;

  const glyph: ReactNode =
    kind === "ember" ? (
      <>
        <g transform="translate(18.8 17.5) scale(1.1)"><path d={FLAME} /></g>
        {earned && <path d="M32 31c2 1.7 2.9 3.1 2.9 4.5a2.9 2.9 0 0 1-5.8 0c0-1.4.9-2.8 2.9-4.5Z" fill="#fdba74" stroke="none" />}
      </>
    ) : kind === "blaze" ? (
      <>
        <g transform="translate(16.4 15.3) scale(1.3)"><path d={FLAME} /></g>
        <g transform="translate(14 28) scale(0.55)" opacity="0.7"><path d={FLAME} /></g>
        <g transform="translate(37 28) scale(0.55)" opacity="0.7"><path d={FLAME} /></g>
      </>
    ) : kind === "comet" ? (
      <polygon points={starPts(32, 32.5, 10.5, 4.6, 5)} />
    ) : kind === "crown" ? (
      <>
        <path d="M19 38.5 21 25.5 27.5 32 32 22.5 36.5 32 43 25.5 45 38.5Z" strokeLinejoin="round" />
        <rect x="19" y="40.5" width="26" height="4" rx="1.6" />
      </>
    ) : null;

  const deco: ReactNode =
    kind === "ember" ? <circle cx="32" cy="29" r="19.5" fill="none" /> :
    kind === "blaze" ? <path d="M32 10.5 47.5 16.5V31c0 10.5-7 17.5-15.5 22C23.5 48.5 16.5 41.5 16.5 31V16.5Z" fill="none" /> :
    kind === "comet" ? <circle cx="32" cy="32" r="16.5" fill="none" /> :
    kind === "crown" ? <circle cx="32" cy="32" r="22.5" fill="none" strokeDasharray="1.5 2.6" strokeLinecap="round" /> :
    <path d="M6 25h52M19 10l7 15 6 33M45 10l-7 15-6 33M26 25l6-15 6 15" fill="none" strokeLinejoin="round" strokeLinecap="round" />;

  const glyphLayer = (
    <>
      {/* engraved highlight (locked) or emboss shadow (earned) sits under the glyph */}
      {!next && (
        <g transform={earned ? "translate(0 1.1)" : "translate(0 0.9)"} fill={earned ? "#000" : "var(--panel)"} fillOpacity={earned ? 0.22 : 1} stroke="none">{glyph}</g>
      )}
      <g fill={ink} fillOpacity={op} stroke="none">{glyph}</g>
    </>
  );

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className="shrink-0 overflow-visible" aria-hidden="true" style={earned ? { filter: `drop-shadow(0 4px 7px ${pal.glow}55)` } : undefined}>
      <defs>
        <linearGradient id={`${id}r`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor={pal.rim[0]} />
          <stop offset="0.5" stopColor={pal.face[0]} />
          <stop offset="1" stopColor={pal.rim[1]} />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0.2" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor={pal.face[0]} />
          <stop offset="1" stopColor={pal.face[1]} />
        </linearGradient>
        <linearGradient id={`${id}h`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="white" stopOpacity="0.6" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${id}l`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="var(--panel)" />
          <stop offset="1" stopColor="var(--subtle)" />
        </linearGradient>
        <clipPath id={`${id}c`}><Shape kind={kind} /></clipPath>
      </defs>

      {kind === "ember" && (
        <>
          {earned ? (
            <>
              <path d="M20 46 14.5 61.500l8.500-3 4 4 3-16Z" fill="#92400e" />
              <path d="M44 46 49.500 61.500l-8.500-3-4 4-3-16Z" fill="#b45309" />
            </>
          ) : (
            <path d="M20 46 14.5 61.500l8.500-3 4 4 3-16ZM44 46 49.500 61.500l-8.500-3-4 4-3-16Z" fill="none" stroke={next ? "#f59e0b" : "var(--line-strong)"} strokeWidth="1.4" strokeLinejoin="round" />
          )}
        </>
      )}

      {earned ? (
        <>
          <Shape kind={kind} fill={`url(#${id}r)`} stroke={pal.rim[1]} strokeOpacity="0.55" strokeWidth="0.8" strokeLinejoin="round" />
          <g transform={inset}><Shape kind={kind} fill={`url(#${id}f)`} strokeLinejoin="round" /></g>
          <g clipPath={`url(#${id}c)`}><ellipse cx="25" cy="11" rx="27" ry="13" transform="rotate(-24 25 11)" fill={`url(#${id}h)`} /></g>
        </>
      ) : next ? (
        <Shape kind={kind} fill="none" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="3 2.6" strokeLinejoin="round" />
      ) : (
        <>
          <Shape kind={kind} fill={`url(#${id}l)`} stroke="var(--line-strong)" strokeWidth="1.5" strokeLinejoin="round" />
          <g transform={inset}><Shape kind={kind} fill="none" stroke="var(--line)" strokeWidth="1.2" strokeLinejoin="round" /></g>
        </>
      )}

      <g stroke={ink} strokeOpacity={op * 0.5} strokeWidth="1.2">{deco}</g>
      {glyphLayer}

      {earned && kind !== "diamond" && <path d="M54 6l1.5 4.2L59.700 11.700l-4.200 1.500L54 17.400l-1.500-4.200L48.300 11.700l4.200-1.500Z" fill="#fff" stroke={pal.face[1]} strokeOpacity="0.7" strokeWidth="0.9" strokeLinejoin="round" />}
      {kind === "diamond" && <path d="M53 3v9M48.500 7.500h9" stroke={earned ? "#22d3ee" : ink} strokeOpacity={earned ? 1 : op} strokeWidth="2.2" strokeLinecap="round" />}
    </svg>
  );
}
