"use client";

import { siCodechef, siCodeforces, siLeetcode } from "simple-icons";
import { cn } from "@/lib/cn";
import { fmtCountdown, type CProblem, type Host } from "@/lib/compete/contests-data";
import { LogoMark } from "../ui";

const LOGOS = { LeetCode: siLeetcode, Codeforces: siCodeforces, CodeChef: siCodechef } as const;

/** Brand colour per host, used for the logo and the blocks on the week radar. */
export const HOST_COLOR: Record<Host, string> = {
  "Ask Senior": "#00a3ff",
  LeetCode: `#${siLeetcode.hex}`,
  Codeforces: `#${siCodeforces.hex}`,
  CodeChef: `#${siCodechef.hex}`,
};

export function HostMark({ host, size = 40 }: { host: Host; size?: number }) {
  if (host === "Ask Senior") return <LogoMark size={size} />;
  const icon = LOGOS[host];
  return (
    <span className="grid shrink-0 place-items-center rounded-xl border border-line bg-white" style={{ width: size, height: size }}>
      <svg width={size * 0.52} height={size * 0.52} viewBox="0 0 24 24" role="img" aria-label={icon.title}>
        <path d={icon.path} fill={`#${icon.hex}`} />
      </svg>
    </span>
  );
}

/** Days, hours, minutes and seconds as soft tiles. Big in the hero, small in a card. */
export function Digits({ ms, size = "lg" }: { ms: number; size?: "lg" | "md" | "sm" }) {
  const t = fmtCountdown(ms);
  const parts: [number, string][] = t.d > 0 ? [[t.d, "days"], [t.h, "hours"], [t.m, "min"], [t.s, "sec"]] : [[t.h, "hours"], [t.m, "min"], [t.s, "sec"]];
  return (
    <div role="timer" aria-label={`${t.d} days ${t.h} hours ${t.m} minutes`} className={cn("flex", size === "lg" ? "gap-2.5" : "gap-2")}>
      {parts.map(([n, label]) => (
        <div key={label} className={cn("grid place-items-center rounded-2xl bg-subtle text-center", size === "lg" ? "min-w-[78px] px-3 py-3" : size === "md" ? "min-w-[64px] rounded-xl px-2.5 py-2" : "min-w-[58px] px-2.5 py-2")}>
          <span className={cn("block font-semibold leading-none tabular-nums tracking-[-0.04em] text-fg", size === "lg" ? "text-[36px]" : size === "md" ? "text-[26px]" : "text-[24px]")}>{String(n).padStart(2, "0")}</span>
          <span className={cn("block text-[11px] font-medium text-fg-subtle", size === "md" ? "mt-1" : "mt-1.5")}>{label}</span>
        </div>
      ))}
    </div>
  );
}

/** Index of the problem where the biggest share of people drop off compared with the one before it. */
export function hingeIndex(problems: CProblem[]) {
  let hinge = 1;
  let drop = 0;
  for (let i = 1; i < problems.length; i++) {
    const d = problems[i - 1].solvedPct - problems[i].solvedPct;
    if (d > drop) {
      drop = d;
      hinge = i;
    }
  }
  return hinge;
}

/**
 * How the round gets harder, drawn as a climb. Each problem is a camp on the mountain, and the harder it is
 * (the fewer people solve it) the higher it sits. A flag marks the summit. Plain line-art, one accent.
 */
export function DifficultyCurve({ problems, className }: { problems: CProblem[]; className?: string }) {
  const W = 240;
  const H = 132;
  const base = 112;
  const top = 34;
  const n = problems.length;
  const x = (i: number) => (n === 1 ? W / 2 : 30 + (i * (W - 30 - 52)) / (n - 1));
  const y = (pct: number) => base - 8 - (1 - pct / 100) * (base - top - 8);
  const pts = problems.map((p, i) => [x(i), y(p.solvedPct)] as const);
  const [sx, sy] = pts[n - 1];
  const trail = pts.map(([px, py], i) => (i === 0 ? `M${px} ${py}` : `C${(pts[i - 1][0] + px) / 2} ${pts[i - 1][1]} ${(pts[i - 1][0] + px) / 2} ${py} ${px} ${py}`)).join(" ");
  // The mountain: the ridge follows the camps, peaks just above the last one, then falls away to the right.
  const ridge = pts.map(([px, py], i) => `${i === 0 ? "M" : "L"}${px} ${py + 9}`).join(" ");
  const mountain = `M8 ${base} L${pts[0][0] - 26} ${pts[0][1] + 17} ${ridge.slice(1)} L${sx} ${sy - 7} L${sx + 22} ${sy + 20} L${W} ${base}Z`;

  return (
    <figure className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label={`The round climbs from problem A to problem ${problems[n - 1].label}. Share of people who solve each: ${problems.map((p) => `${p.label} ${p.solvedPct}%`).join(", ")}`}>
        {/* Far peaks, clouds and the ground */}
        <path d={`M${W * 0.52} ${base} L${W * 0.7} 46 L${W * 0.86} ${base}Z`} fill="var(--line)" opacity="0.45" />
        <path d={`M-4 ${base} L28 62 L58 ${base}Z`} fill="var(--line)" opacity="0.35" />
        <path d="M26 24c0-5 4-8 8.5-8 2 0 3.800.8 5 2 1.200-1.300 3-2 5-2 4.500 0 8 3.200 8 8" fill="none" stroke="var(--line-strong)" strokeWidth="1.25" strokeLinecap="round" opacity="0.8" />
        <path d="M168 18c0-4 3-6.500 6.500-6.500 1.600 0 3 .6 4 1.600 1-1 2.400-1.600 4-1.600 3.500 0 6.500 2.500 6.500 6.500" fill="none" stroke="var(--line-strong)" strokeWidth="1.25" strokeLinecap="round" opacity="0.8" />

        {/* The mountain you climb */}
        <path d={mountain} fill="var(--panel)" stroke="var(--line-strong)" strokeWidth="1.25" strokeLinejoin="round" />
        <path d={`M${sx - 9} ${sy + 2} l5 5 4-6 4 6 5-5`} fill="none" stroke="var(--line-strong)" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" opacity="0.7" />
        <line x1="0" x2={W} y1={base} y2={base} stroke="var(--line-strong)" strokeWidth="1.25" strokeLinecap="round" />

        {/* The trail, with camps */}
        <path d={trail} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeDasharray="3 5" className="climb-trail" />
        {pts.map(([px, py], i) => (
          <g key={problems[i].label}>
            <circle cx={px} cy={py} r="8.5" fill={i === n - 1 ? "var(--accent)" : "var(--panel)"} stroke="var(--accent)" strokeWidth="2" />
            <text x={px} y={py + 3.400} textAnchor="middle" fontSize="9.500" fontWeight="700" fill={i === n - 1 ? "white" : "var(--accent-fg)"}>{problems[i].label}</text>
          </g>
        ))}

        {/* The summit flag */}
        <line x1={sx} x2={sx} y1={sy - 8.500} y2={sy - 28} stroke="var(--fg-muted)" strokeWidth="1.5" strokeLinecap="round" />
        <path d={`M${sx} ${sy - 28} l14 5.500 -14 5.500Z`} fill="var(--accent)" />
      </svg>
    </figure>
  );
}

export const fmtCount = (n: number) => n.toLocaleString("en-US");
