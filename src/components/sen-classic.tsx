// The original Sen (glasses on a dark tile), kept as a reference. Not used anywhere. The current Sen is sen-character.tsx.
"use client";

import { useSyncExternalStore } from "react";

export type SenClassicMood = "focus" | "excited" | "wave" | "happy";

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

const INK = "#e2e8f0";
const ACCENT = "#38bdf8";
const LENS = "#09101e";
const SPLINE = "0.45 0 0.55 1";

function Sparkle({ x, y, delay, run }: { x: number; y: number; delay: string; run: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 -3 .8 -.8 3 0 .8 .8 0 3-.8 .8-3 0-.8-.8Z" fill={ACCENT}>
        {run && (
          <>
            <animateTransform attributeName="transform" type="scale" values="0.2;1;0.2" dur="2.2s" begin={delay} repeatCount="indefinite" additive="sum" />
            <animate attributeName="opacity" values="0;1;0" dur="2.2s" begin={delay} repeatCount="indefinite" />
          </>
        )}
      </path>
    </g>
  );
}

function Pupil({ cx, cy, r, run, blinkDur }: { cx: number; cy: number; r: number; run: boolean; blinkDur: string }) {
  return (
    <g transform={`translate(${cx} ${cy})`}>
      {run && (
        <animateTransform
          attributeName="transform"
          type="scale"
          values="1 1;1 1;1 0.08;1 1"
          keyTimes="0;0.93;0.965;1"
          dur={blinkDur}
          repeatCount="indefinite"
          additive="sum"
        />
      )}
      <circle r={r} fill={ACCENT} />
      <circle cx={r * 0.32} cy={-r * 0.34} r={r * 0.32} fill="white" />
    </g>
  );
}

export function SenLiveClassic({ mood = "focus", size = 44 }: { mood?: SenClassicMood; size?: number }) {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedQuery).matches,
    () => true,
  );
  const run = !reduced;
  const dot = Math.max(5, Math.round(size * 0.18));
  const id = `sen-classic-live-${mood}-${size}`;
  const stroke = { stroke: INK, strokeWidth: 2.4, strokeLinecap: "round", strokeLinejoin: "round" } as const;

  const wrapper =
    mood === "focus"
      ? { type: "translate", values: "0 0;0 -1.5;0 0", keyTimes: "0;0.5;1", dur: "3.8s", spline: true }
      : mood === "excited"
        ? { type: "translate", values: "0 0;0 -3.4;0 0;0 -1.3;0 0", keyTimes: "0;0.3;0.55;0.75;1", dur: "1.5s", spline: false }
        : mood === "wave"
          ? { type: "rotate", values: "-5 24 24;5 24 24;-5 24 24", keyTimes: "0;0.5;1", dur: "2.8s", spline: true }
          : { type: "translate", values: "0 0;0 -2;0 0", keyTimes: "0;0.5;1", dur: "2.2s", spline: true };

  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className="overflow-visible">
        <defs>
          <linearGradient id={`${id}-bg`} x1="24" y1="0" x2="24" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2a3752" />
            <stop offset="1" stopColor="#0f172a" />
          </linearGradient>
          <linearGradient id={`${id}-rim`} x1="24" y1="0" x2="24" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="white" stopOpacity="0.24" />
            <stop offset="0.5" stopColor="white" stopOpacity="0.04" />
            <stop offset="1" stopColor="white" stopOpacity="0.08" />
          </linearGradient>
        </defs>

        <g>
          {run && (
            <animateTransform
              attributeName="transform"
              type={wrapper.type}
              values={wrapper.values}
              keyTimes={wrapper.keyTimes}
              dur={wrapper.dur}
              repeatCount="indefinite"
              {...(wrapper.spline ? { calcMode: "spline", keySplines: `${SPLINE};${SPLINE}` } : {})}
            />
          )}
          <rect width="48" height="48" rx="14" fill={`url(#${id}-bg)`} />
          <rect x="0.5" y="0.5" width="47" height="47" rx="13.5" fill="none" stroke={`url(#${id}-rim)`} />

          {/* glasses */}
          <circle cx="16" cy="25" r="7.1" fill={LENS} {...stroke} />
          <circle cx="32" cy="25" r="7.1" fill={LENS} {...stroke} />
          <path d="M23.1 24.2c.5-.9 1.2-1.3 1.9-1.3s1.4.4 1.9 1.3" fill="none" {...stroke} strokeWidth={2.1} />
          <path d="M8.9 23.4 6.4 21.2M39.1 23.4l2.5-2.2" fill="none" {...stroke} strokeOpacity="0.6" strokeWidth={2} />

          {mood === "focus" && (
            <g>
              {run && (
                <animateTransform
                  attributeName="transform"
                  type="translate"
                  values="0 0;2.4 0.8;2.4 0.8;-1.8 0.4;-1.8 0.4;0 -0.6;0 0"
                  keyTimes="0;0.16;0.38;0.52;0.72;0.86;1"
                  dur="8s"
                  repeatCount="indefinite"
                  calcMode="spline"
                  keySplines={Array(6).fill(SPLINE).join(";")}
                />
              )}
              <Pupil cx={16} cy={25} r={2.4} run={run} blinkDur="5s" />
              <Pupil cx={32} cy={25} r={2.4} run={run} blinkDur="5s" />
            </g>
          )}

          {mood === "excited" && (
            <>
              <path d="M10.2 15.6q5.8-3.4 11.6 0M26.2 15.6q5.8-3.4 11.6 0" fill="none" {...stroke} strokeWidth={1.8} strokeOpacity="0.8" />
              <Pupil cx={16} cy={25} r={3.3} run={run} blinkDur="3.6s" />
              <Pupil cx={32} cy={25} r={3.3} run={run} blinkDur="3.6s" />
              <path d="M19.2 35.4q4.8 6.2 9.6 0Z" fill={INK} />
            </>
          )}

          {mood === "wave" && (
            <>
              <path d="M10.4 16.4q5.6-3 11.2 0M26.4 16.4q5.6-3 11.2 0" fill="none" {...stroke} strokeWidth={1.8} strokeOpacity="0.8" />
              <g transform="translate(0 -0.8)">
                <Pupil cx={16} cy={25} r={2.3} run={run} blinkDur="4.2s" />
                <Pupil cx={32} cy={25} r={2.3} run={run} blinkDur="4.2s" />
              </g>
              <path d="M20 36q4 3.4 8 0" fill="none" {...stroke} strokeWidth={2} />
            </>
          )}

          {mood === "happy" && (
            <>
              <path d="M12.2 27q3.8-5.4 7.6 0M28.2 27q3.8-5.4 7.6 0" fill="none" stroke={ACCENT} strokeWidth={2.4} strokeLinecap="round" />
              <path d="M18.6 35.4q5.4 5.4 10.8 0" fill="none" {...stroke} strokeWidth={2.1} />
            </>
          )}
        </g>

        {mood === "focus" && <Sparkle x={43} y={7} delay="0.4s" run={run} />}
        {mood === "excited" && (
          <>
            <Sparkle x={43} y={6} delay="0s" run={run} />
            <Sparkle x={4} y={10} delay="0.7s" run={run} />
          </>
        )}
        {mood === "happy" && (
          <>
            <Sparkle x={43} y={7} delay="0s" run={run} />
            <Sparkle x={4} y={12} delay="0.6s" run={run} />
            <Sparkle x={45} y={36} delay="1.2s" run={run} />
          </>
        )}
      </svg>

      <span
        className="absolute -bottom-0.5 -right-0.5 grid place-items-center rounded-full bg-panel"
        style={{ width: dot + 3, height: dot + 3 }}
      >
        <span className="relative flex" style={{ width: dot, height: dot }}>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-full rounded-full bg-success" />
        </span>
      </span>
    </span>
  );
}

export function SenMarkClassic({ size = 32, thinking = false }: { size?: number; thinking?: boolean }) {
  const id = `sen-classic-${size}`;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={`${id}-bg`} x1="12" y1="0" x2="12" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#253148" />
          <stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id={`${id}-rim`} x1="12" y1="0" x2="12" y2="24" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="white" stopOpacity="0.22" />
          <stop offset="0.5" stopColor="white" stopOpacity="0.04" />
          <stop offset="1" stopColor="white" stopOpacity="0.08" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="7" fill={`url(#${id}-bg)`} />
      <rect x="0.5" y="0.5" width="23" height="23" rx="6.5" fill="none" stroke={`url(#${id}-rim)`} />
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="7.8" cy="12.5" r="3.05" stroke="white" strokeWidth="1.35" />
        <circle cx="16.2" cy="12.5" r="3.05" stroke="white" strokeWidth="1.35" />
        <path d="M10.85 12.1q1.15-1.05 2.3 0" stroke="white" strokeWidth="1.3" />
        <path d="M4.75 12.1 3.9 10.9M19.25 12.1l.85-1.2" stroke="white" strokeWidth="1.3" strokeOpacity="0.6" />
        <path
          d="M6.15 11.6a1.9 1.9 0 0 1 1.05-1.05"
          stroke="#38bdf8"
          strokeWidth="1"
          className={thinking ? "sen-glint" : undefined}
          style={{ transformOrigin: "7.8px 12.5px" }}
        />
        <path
          d="M14.55 11.6a1.9 1.9 0 0 1 1.05-1.05"
          stroke="#38bdf8"
          strokeWidth="1"
          className={thinking ? "sen-glint" : undefined}
          style={{ transformOrigin: "16.2px 12.5px" }}
        />
      </g>
    </svg>
  );
}
