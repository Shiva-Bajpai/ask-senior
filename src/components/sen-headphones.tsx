// The headphones version of Sen, kept as a reference. Not used anywhere. The current Sen is sen-character.tsx.
"use client";

import { useId } from "react";

export type SenHeadphonesMood = "focus" | "excited" | "wave" | "happy";

const GLOW = "#7ee7ff";
const SPLINE = "0.45 0 0.55 1";

/**
 * Sen, your study buddy: a pearl head with a dark glowing face and headphones in the brand gradient.
 * Calm and clever on the outside, warm on the inside.
 */
export function SenCharacterHeadphones({ size = 40, mood = "focus", run = false, thinking = false }: { size?: number; mood?: SenHeadphonesMood; run?: boolean; thinking?: boolean }) {
  const id = useId().replace(/:/g, "");
  const rich = size >= 22;
  const arcs = mood === "happy" || mood === "excited";

  const bob =
    mood === "excited"
      ? { type: "translate", values: "0 0;0 -3;0 0;0 -1.2;0 0", keyTimes: "0;0.3;0.55;0.75;1", dur: "1.4s", spline: false }
      : mood === "wave"
        ? { type: "rotate", values: "-5 24 40;5 24 40;-5 24 40", keyTimes: "0;0.5;1", dur: "2.6s", spline: true }
        : { type: "translate", values: "0 0;0 -1.4;0 0", keyTimes: "0;0.5;1", dur: "3.4s", spline: true };

  const eye = (cx: number, winking: boolean) => {
    if (arcs || winking) {
      return <path key={cx} d={`M${cx - 3} 28.4q3-5 6 0`} fill="none" stroke={GLOW} strokeWidth="2.2" strokeLinecap="round" />;
    }
    const ry = 3.5;
    return (
      <g key={cx} transform={`translate(${cx} 26.8)`}>
        {run && <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.1;1 1" keyTimes="0;0.94;0.97;1" dur="4.6s" repeatCount="indefinite" additive="sum" />}
        {rich && <ellipse rx="4.4" ry="5.2" fill={GLOW} fillOpacity="0.22" />}
        <ellipse rx="2.4" ry={ry} fill={`url(#${id}-eye)`} />
        <circle cx="0.8" cy={-1.2} r="0.9" fill="#fff" />
      </g>
    );
  };

  return (
    <svg viewBox="-1 -1 50 50" width={size} height={size} aria-hidden="true" className="shrink-0 overflow-visible" style={{ filter: "drop-shadow(0 1.5px 2px rgb(70 80 200 / 0.28))" }}>
      <defs>
        <linearGradient id={`${id}-shell`} x1="0" y1="0" x2="0.2" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.7" stopColor="#eef1ff" />
          <stop offset="1" stopColor="#d3d9ff" />
        </linearGradient>
        <linearGradient id={`${id}-brand`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#38bdf8" />
          <stop offset="0.55" stopColor="#6d7cff" />
          <stop offset="1" stopColor="#b36cf2" />
        </linearGradient>
        <linearGradient id={`${id}-screen`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b2358" />
          <stop offset="1" stopColor="#0c1030" />
        </linearGradient>
        <linearGradient id={`${id}-eye`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8f6ff" />
          <stop offset="1" stopColor="#4cc9f5" />
        </linearGradient>
      </defs>

      <g>
        {run && (
          <animateTransform
            attributeName="transform"
            type={bob.type}
            values={bob.values}
            keyTimes={bob.keyTimes}
            dur={bob.dur}
            repeatCount="indefinite"
            {...(bob.spline ? { calcMode: "spline", keySplines: `${SPLINE};${SPLINE}` } : {})}
          />
        )}

        {/* headphone band, behind the head */}
        <path d="M5 26C5 1 43 1 43 26" fill="none" stroke={`url(#${id}-brand)`} strokeWidth="3.4" strokeLinecap="round" />

        {/* head */}
        <rect x="6" y="9.5" width="36" height="34" rx="15" fill={`url(#${id}-shell)`} />
        <rect x="6.4" y="9.9" width="35.2" height="33.2" rx="14.6" fill="none" stroke="#8b93ff" strokeOpacity="0.35" strokeWidth="0.8" />
        {rich && <path d="M12.5 13.4q6-2.2 12-1.2" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeOpacity="0.9" />}

        {/* face screen */}
        <rect x="10" y="16.5" width="28" height="22" rx="10" fill={`url(#${id}-screen)`} />
        {rich && (
          <>
            <ellipse cx="14.4" cy="32.4" rx="2.3" ry="1.4" fill="#ff8fb1" fillOpacity="0.55" />
            <ellipse cx="33.6" cy="32.4" rx="2.3" ry="1.4" fill="#ff8fb1" fillOpacity="0.55" />
          </>
        )}

        {/* eyes */}
        <g transform={thinking ? "translate(1.2 -1.6)" : undefined}>
          {run && mood === "focus" && !thinking && (
            <animateTransform attributeName="transform" type="translate" values="0 0;1.4 0.4;1.4 0.4;-1.3 0.2;-1.3 0.2;0 0" keyTimes="0;0.18;0.4;0.58;0.8;1" dur="9s" repeatCount="indefinite" calcMode="spline" keySplines={Array(5).fill(SPLINE).join(";")} />
          )}
          {eye(18.5, false)}
          {eye(29.5, mood === "wave")}
        </g>

        {/* mouth */}
        {mood === "excited" ? (
          <path d="M20.4 32q3.6 .6 7.2 0q-.4 4.6-3.6 4.6t-3.6-4.6Z" fill={GLOW} />
        ) : (
          <path d={mood === "happy" ? "M20 31.8q4 4.2 8 0" : "M21.2 32.4q2.8 2.8 5.6 0"} fill="none" stroke={GLOW} strokeWidth="1.8" strokeLinecap="round" />
        )}

        {/* ear cups */}
        <rect x="1.6" y="21" width="7" height="14" rx="3.5" fill={`url(#${id}-brand)`} />
        <rect x="39.4" y="21" width="7" height="14" rx="3.5" fill={`url(#${id}-brand)`} />
        {rich && (
          <>
            <rect x="2.4" y="21.8" width="2" height="9" rx="1" fill="#fff" fillOpacity="0.35" />
            <rect x="40.2" y="21.8" width="2" height="9" rx="1" fill="#fff" fillOpacity="0.35" />
            <circle cx="43" cy="31.6" r="3" fill={GLOW} fillOpacity={thinking ? 0.5 : 0} className={thinking ? "sen-bulb" : undefined} />
            <circle cx="43" cy="31.6" r="1" fill={GLOW} />
          </>
        )}
      </g>

      {mood === "happy" && (
        <g fill="#ffc247">
          {[[45, 7], [2, 9]].map(([x, y]) => (
            <path key={x} transform={`translate(${x} ${y})`} d="M0 -3.4 .9 -.9 3.4 0 .9 .9 0 3.4-.9 .9-3.4 0-.9-.9Z">
              {run && <animate attributeName="opacity" values="0;1;0" dur="2s" begin={x === 2 ? "0.8s" : "0s"} repeatCount="indefinite" />}
            </path>
          ))}
        </g>
      )}
    </svg>
  );
}
