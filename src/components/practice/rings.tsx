"use client";

import { useId } from "react";

import { sectionProgress, type Sheet } from "@/lib/practice/data";

export const n2 = (v: number) => Math.round(v * 100) / 100;

const SEAL = "M12.00 1.80L14.30 3.40L17.10 3.17L18.29 5.71L20.83 6.90L20.60 9.70L22.20 12.00L20.60 14.30L20.83 17.10L18.29 18.29L17.10 20.83L14.30 20.60L12.00 22.20L9.70 20.60L6.90 20.83L5.71 18.29L3.17 17.10L3.40 14.30L1.80 12.00L3.40 9.70L3.17 6.90L5.71 5.71L6.90 3.17L9.70 3.40Z";

function star(cx: number, cy: number, r: number) {
  return Array.from({ length: 10 }, (_, i) => {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 === 0 ? r : r * 0.46;
    return `${n2(cx + rr * Math.cos(a))},${n2(cy + rr * Math.sin(a))}`;
  }).join(" ");
}

export function SealScore({ pct, size = 124, label }: { pct: number; size?: number; label?: string }) {
  const id = useId();
  const [a, b] = pct >= 80 ? ["#6ee7b7", "#059669"] : pct >= 50 ? ["#fcd34d", "#d97706"] : ["#fda4af", "#e11d48"];
  const stars = pct >= 90 ? 3 : pct >= 60 ? 2 : pct >= 30 ? 1 : 0;
  const k = size / 24;
  return (
    <div className="shrink-0 text-center" style={{ width: size }} role="img" aria-label={`${pct}%${label ? " " + label : ""}`}>
      <div className="relative" style={{ width: size, height: size }}>
        <svg viewBox={`0 0 ${size} ${size}`} className="size-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor={a} />
              <stop offset="1" stopColor={b} />
            </linearGradient>
            <radialGradient id={`${id}s`} cx="0.3" cy="0.2" r="0.8">
              <stop offset="0" stopColor="white" stopOpacity="0.45" />
              <stop offset="0.7" stopColor="white" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={`scale(${n2(k * 0.96)}) translate(0.5 0.5)`} style={{ filter: `drop-shadow(0 ${size * 0.04}px ${size * 0.08}px ${b}66)` }}>
            <path d={SEAL} fill={`url(#${id}g)`} stroke={`url(#${id}g)`} strokeWidth="2.4" strokeLinejoin="round" />
            <path d={SEAL} fill={`url(#${id}s)`} stroke="none" />
          </g>
          <circle cx={size / 2} cy={size / 2} r={size * 0.35} fill="none" stroke="white" strokeOpacity="0.4" strokeDasharray={`${n2(size * 0.012)} ${n2(size * 0.03)}`} strokeLinecap="round" />
          {[0, 1, 2].map((i) => (
            <polygon key={i} points={star(size / 2 + (i - 1) * size * 0.14, size * 0.69, size * 0.052)} fill="white" fillOpacity={i < stars ? 1 : 0.3} />
          ))}
        </svg>
        <div className="absolute inset-x-0 text-white" style={{ top: size * 0.27 }}>
          <span className="block font-semibold leading-none tabular-nums tracking-[-0.045em]" style={{ fontSize: size * 0.27 }}>
            {pct}<span className="font-medium opacity-70" style={{ fontSize: size * 0.11 }}>%</span>
          </span>
        </div>
      </div>
      {label && <p className="mt-2 text-[11.5px] text-white/50">{label}</p>}
    </div>
  );
}

export function SheetRoute({ sheet, solved }: { sheet: Sheet; solved: ReadonlySet<string> }) {
  const { parts, current } = sectionProgress(sheet, solved);
  const allDone = parts.every((x) => x.done === x.total);
  return (
    <ol className="relative flex w-[200px] flex-col" aria-label="Sections">
      {parts.map((x, i) => {
        const done = x.done === x.total;
        const isNow = !allDone && i === current;
        const last = i === parts.length - 1;
        return (
          <li key={x.title} className="relative flex items-center gap-3 py-[5px]">
            {!last && <span aria-hidden="true" className={`absolute left-[8.5px] top-[calc(50%+9px)] h-[calc(100%)] w-[2px] rounded-full ${done ? "bg-[#34d399]/70" : "bg-white/15"}`} />}
            <span
              aria-hidden="true"
              className={`relative grid size-[18px] shrink-0 place-items-center rounded-full ${done ? "bg-[#34d399]" : isNow ? "bg-[#0f172a] ring-2 ring-[#38bdf8] shadow-[0_0_10px_rgb(56_189_248/0.55)]" : "border-2 border-white/20"}`}
            >
              {isNow && <span className="size-[7px] rounded-full bg-[#38bdf8]" />}
            </span>
            <span className={`min-w-0 flex-1 truncate text-[12.5px] ${isNow ? "font-semibold text-white" : done ? "text-white/60" : "text-white/40"}`}>{x.title}</span>
            <span className={`shrink-0 text-[11.5px] tabular-nums ${isNow ? "text-[#7dd3fc]" : "text-white/35"}`}>{x.done}/{x.total}</span>
          </li>
        );
      })}
    </ol>
  );
}
