import {
  Award01Icon,
  BubbleChatIcon,
  ChampionIcon,
  CodeIcon,
  FireIcon,
  Flag02Icon,
  LockIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import { Card } from "../card";
import { Icon } from "../ui";
import { IfNew } from "./fresh";
import { badges, type Badge, type BadgeShape, type BadgeTier } from "./data";

const GLYPH: Record<string, IconSvgElement> = {
  streak30: FireIcon,
  top10: ChampionIcon,
  hundred: CodeIcon,
  helper: BubbleChatIcon,
  first: Flag02Icon,
  knight: Award01Icon,
};

const TIER: Record<BadgeTier, { rimA: string; rimB: string; faceA: string; faceB: string; ink: string; glow: string }> = {
  gold: { rimA: "#fde68a", rimB: "#b45309", faceA: "#f59e0b", faceB: "#b45309", ink: "#fffbeb", glow: "245 158 11" },
  silver: { rimA: "#f1f5f9", rimB: "#64748b", faceA: "#94a3b8", faceB: "#475569", ink: "#ffffff", glow: "100 116 139" },
  bronze: { rimA: "#fed7aa", rimB: "#9a3412", faceA: "#ea7a3a", faceB: "#9a3412", ink: "#fff7ed", glow: "234 88 12" },
  cyan: { rimA: "#a5e6ff", rimB: "#0369a1", faceA: "#1aaeff", faceB: "#0369a1", ink: "#f0faff", glow: "0 163 255" },
  violet: { rimA: "#ddd6fe", rimB: "#5b21b6", faceA: "#8b5cf6", faceB: "#5b21b6", ink: "#f5f3ff", glow: "124 58 237" },
  rose: { rimA: "#fecdd3", rimB: "#9f1239", faceA: "#f43f5e", faceB: "#9f1239", ink: "#fff1f2", glow: "225 29 72" },
};

function polygon(n: number, r: number, rot = -90, rIn?: number) {
  const pts: string[] = [];
  const steps = rIn ? n * 2 : n;
  for (let i = 0; i < steps; i++) {
    const a = ((rot + (i * 360) / steps) * Math.PI) / 180;
    const rad = rIn && i % 2 === 1 ? rIn : r;
    pts.push(`${(32 + rad * Math.cos(a)).toFixed(2)} ${(32 + rad * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join("L")}Z`;
}

export const SHAPES: Record<BadgeShape, { outer: string; inner: string }> = {
  hex: { outer: polygon(6, 29.5, -90), inner: polygon(6, 24.5, -90) },
  seal: { outer: polygon(12, 30.5, -90, 27.2), inner: "M32 8a24 24 0 1 0 0 48 24 24 0 0 0 0-48Z" },
  round: { outer: "M32 2.5a29.5 29.5 0 1 0 0 59 29.5 29.5 0 0 0 0-59Z", inner: "M32 8a24 24 0 1 0 0 48 24 24 0 0 0 0-48Z" },
  arch: {
    outer: "M6.5 58V31C6.5 14.7 17.8 3 32 3s25.5 11.7 25.5 28v27Z",
    inner: "M12 52.5V31C12 18.3 20.4 8.5 32 8.5S52 18.3 52 31v21.5Z",
  },
  diamond: { outer: "M32 2.5 61.5 32 32 61.5 2.5 32Z", inner: "M32 9.5 54.5 32 32 54.5 9.5 32Z" },
  shield: {
    outer: "M32 2.5c6.6 4.4 14 6.2 24.5 6.2v21.2c0 14.6-9.4 25-24.5 31.6C16.9 54.9 7.5 44.5 7.5 29.9V8.7C18 8.7 25.4 6.9 32 2.5Z",
    inner: "M32 8.6c5.8 3.7 12 5.3 20.5 5.5v15.8c0 11.8-7.4 20.3-20.5 26.4-13.1-6.1-20.5-14.6-20.5-26.4V14.1C20 13.9 26.2 12.3 32 8.6Z",
  },
};

function Medallion({ badge: b, size = 64 }: { badge: Badge; size?: number }) {
  const t = TIER[b.tier];
  const shape = SHAPES[b.shape];
  const id = `bd-${b.id}`;

  if (!b.earned) {
    const pct = b.progress ? b.progress.value / b.progress.goal : 0;
    return (
      <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
          <path d={shape.outer} fill="none" strokeWidth="1.6" strokeDasharray="3 3.2" className="stroke-line-strong" />
          <path d={shape.inner} className="fill-subtle" />
          {b.progress && (
            <path
              d={shape.outer}
              fill="none"
              strokeWidth="2.4"
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray={`${pct} 1`}
              className="stroke-accent"
            />
          )}
        </svg>
        <span className="absolute inset-0 grid place-items-center text-fg-subtle">
          <Icon icon={LockIcon} size={size * 0.3} strokeWidth={1.6} />
        </span>
      </span>
    );
  }

  return (
    <span
      className="relative grid shrink-0 place-items-center transition-transform duration-300 group-hover/badge:-translate-y-0.5 group-hover/badge:scale-[1.04]"
      style={{ width: size, height: size, filter: `drop-shadow(0 6px 10px rgb(${t.glow} / 0.28))` }}
    >
      <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="overflow-visible">
        <defs>
          <linearGradient id={`${id}-rim`} x1="12" y1="4" x2="52" y2="60" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={t.rimA} />
            <stop offset="1" stopColor={t.rimB} />
          </linearGradient>
          <linearGradient id={`${id}-face`} x1="20" y1="8" x2="44" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={t.faceA} />
            <stop offset="1" stopColor={t.faceB} />
          </linearGradient>
          <radialGradient id={`${id}-shine`} cx="0.3" cy="0.18" r="0.75">
            <stop offset="0" stopColor="white" stopOpacity="0.5" />
            <stop offset="0.55" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <clipPath id={`${id}-clip`}>
            <path d={shape.inner} />
          </clipPath>
        </defs>
        <path d={shape.outer} fill={`url(#${id}-rim)`} />
        <path d={shape.inner} fill={`url(#${id}-face)`} />
        <g clipPath={`url(#${id}-clip)`}>
          <rect width="64" height="64" fill={`url(#${id}-shine)`} />
          <path d="M-4 52 30 -4h8L4 62Z" fill="white" fillOpacity="0.07" />
        </g>
        <path d={shape.inner} fill="none" stroke="white" strokeOpacity="0.28" strokeWidth="0.8" />
      </svg>
      <span className="absolute inset-0 grid place-items-center drop-shadow-[0_1px_1px_rgb(0_0_0/0.35)]" style={{ color: t.ink }}>
        <Icon icon={GLYPH[b.id]} size={size * 0.38} strokeWidth={1.9} />
      </span>
    </span>
  );
}

const NEW_BADGES: Badge[] = badges.map((b) => ({
  ...b,
  earned: false,
  detail: b.id === "streak30" ? "Study 30 days in a row" : b.id === "top10" ? "Finish a contest in the top 10%" : b.id === "hundred" ? "Solve 300 problems" : b.id === "helper" ? "Get 25 answers upvoted" : b.id === "first" ? "Enter a rated contest" : "Reach 1800 contest rating",
  progress: { value: 0, goal: b.progress?.goal ?? (b.id === "streak30" ? 30 : b.id === "hundred" ? 300 : b.id === "helper" ? 25 : 1) },
}));

export function BadgesCard() {
  return (
    <IfNew empty={<BadgesView list={NEW_BADGES} />}>
      <BadgesView list={badges} />
    </IfNew>
  );
}

function BadgesView({ list: badges }: { list: Badge[] }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <Card title="Badges" subtitle={`${earned} of ${badges.length} earned`}>
      <ul className="grid grid-cols-3 gap-x-1 gap-y-5">
        {badges.map((b) => (
          <li key={b.id} className="group/badge flex flex-col items-center text-center">
            <Medallion badge={b} />
            <span className={cn("mt-2.5 text-[12.5px] font-semibold leading-tight tracking-[-0.01em]", b.earned ? "text-fg" : "text-fg-muted")}>
              {b.label}
            </span>
            {b.earned ? (
              <span className="mt-0.5 text-[11px] leading-tight text-fg-subtle">{b.detail}</span>
            ) : (
              <span className="mt-1 w-full max-w-[84px]">
                {b.progress && (
                  <span className="block text-[11px] font-medium tabular-nums leading-tight text-fg-muted">
                    {b.progress.value.toLocaleString("en-IN")}
                    <span className="font-normal text-fg-subtle"> / {b.progress.goal.toLocaleString("en-IN")}</span>
                  </span>
                )}
                <span className="mt-0.5 block text-[10.5px] leading-tight text-fg-subtle">{b.detail}</span>
              </span>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
