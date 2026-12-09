// The aurora orb version of Sen, kept as a reference. Not used anywhere. The current Sen is sen-character.tsx (the cloud).
"use client";

import { useId } from "react";

export type SenOrbMood = "focus" | "excited" | "wave" | "happy";
export type SenOrbTone = "aurora" | "ember" | "mint" | "ocean" | "sunset" | "pearl";

type Palette = { base: [string, string, string, string]; halo: string; core: string; blobs: [string, string, string, string]; happy: string; ripple: string; spark: string };

const TONES: Record<SenOrbTone, Palette> = {
  aurora: { base: ["#c9fbff", "#25d0e8", "#5b6cf0", "#3b2fc0"], halo: "#3fe0e8", core: "#aef3ff", blobs: ["#3ee8a8", "#9a7bff", "#22d3ee", "#f08bf0"], happy: "#9bffd0", ripple: "#5eead4", spark: "#d8fbff" },
  ember: { base: ["#fff1d0", "#ffa24f", "#f0506e", "#b8379f"], halo: "#ff8a4a", core: "#ffd9a0", blobs: ["#ffc861", "#ff4f6d", "#ff8a3d", "#a64dff"], happy: "#ffe08a", ripple: "#ff9a5a", spark: "#ffe7b0" },
  mint: { base: ["#eafff5", "#34d399", "#0d9488", "#134e4a"], halo: "#34d399", core: "#c9ffe6", blobs: ["#a7f3d0", "#2dd4bf", "#86efac", "#67e8f9"], happy: "#d9ffb0", ripple: "#6ee7b7", spark: "#e6fff3" },
  ocean: { base: ["#dbeafe", "#3b82f6", "#1d4ed8", "#1e1b4b"], halo: "#60a5fa", core: "#bfdbfe", blobs: ["#60a5fa", "#22d3ee", "#818cf8", "#c4b5fd"], happy: "#a5f3fc", ripple: "#7dd3fc", spark: "#e0f2fe" },
  sunset: { base: ["#ffe4f1", "#f472b6", "#a855f7", "#3b1478"], halo: "#e879f9", core: "#fbcfe8", blobs: ["#fda4af", "#f0abfc", "#fbbf24", "#818cf8"], happy: "#fde68a", ripple: "#f0abfc", spark: "#ffeaf6" },
  pearl: { base: ["#ffffff", "#e5e9f2", "#9aa6bf", "#4b5675"], halo: "#b6c2e0", core: "#ffffff", blobs: ["#ffffff", "#c7d2fe", "#bae6fd", "#e9d5ff"], happy: "#fff4cc", ripple: "#c7d2fe", spark: "#ffffff" },
};

/**
 * Sen as a living orb. A perfect circle with no rim and no gloss: bands of colour swirl slowly inside it and a
 * soft core beats like a pulse. It ripples when it listens, spins up when it thinks, and brightens when pleased.
 */
export function SenCharacterOrb({ size = 40, mood = "focus", run = false, thinking = false, tone = "aurora" }: { size?: number; mood?: SenOrbMood; run?: boolean; thinking?: boolean; tone?: SenOrbTone }) {
  const id = useId().replace(/:/g, "");
  const c = TONES[tone];
  const happy = mood === "happy";
  const fast = thinking || mood === "excited";
  const t = (s: number) => `${(fast ? s * 0.4 : s).toFixed(1)}s`;
  const beat = fast ? "0.9s" : "1.9s";

  const rot = (from: number, dur: string, dir = 1) => (
    <animateTransform attributeName="transform" type="rotate" from={`${from} 24 24`} to={`${from + 360 * dir} 24 24`} dur={dur} repeatCount="indefinite" />
  );

  return (
    <svg viewBox="-4 -4 56 56" width={size} height={size} aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <radialGradient id={`${id}-base`} cx="0.5" cy="0.5" r="0.55">
          <stop offset="0" stopColor={c.base[0]} />
          <stop offset="0.38" stopColor={c.base[1]} />
          <stop offset="0.78" stopColor={c.base[2]} />
          <stop offset="1" stopColor={c.base[3]} />
        </radialGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0.3" stopColor={c.halo} stopOpacity="0.5" />
          <stop offset="1" stopColor={c.halo} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-core`}>
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor={c.core} stopOpacity="0" />
        </radialGradient>
        <filter id={`${id}-soft`} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="3.4" />
        </filter>
        <filter id={`${id}-edge`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="0.5" />
        </filter>
        <clipPath id={`${id}-clip`}>
          <circle cx="24" cy="24" r="16.5" />
        </clipPath>
      </defs>

      {/* halo that breathes */}
      <circle cx="24" cy="24" r="25" fill={`url(#${id}-halo)`}>
        {run && <animate attributeName="opacity" values="0.55;1;0.55" dur={beat} repeatCount="indefinite" />}
      </circle>

      {/* ripples: it is listening */}
      {run && !thinking &&
        [0, 1].map((k) => {
          const d = mood === "excited" ? 1.6 : 3.6;
          return (
            <circle key={k} cx="24" cy="24" r="17" fill="none" stroke={c.ripple} strokeWidth="0.8">
              <animate attributeName="r" values="17;27" dur={`${d}s`} begin={`${k * d * 0.5}s`} repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.5;0" dur={`${d}s`} begin={`${k * d * 0.5}s`} repeatCount="indefinite" />
            </circle>
          );
        })}

      <g filter={`url(#${id}-edge)`}>
        <g clipPath={`url(#${id}-clip)`}>
          <rect x="0" y="0" width="48" height="48" fill={`url(#${id}-base)`} />

          {/* colour drifting inside */}
          <g filter={`url(#${id}-soft)`}>
            <g>
              {run && rot(0, t(9))}
              <circle cx="24" cy="12" r="9" fill={happy ? c.happy : c.blobs[0]} />
            </g>
            <g>
              {run && rot(160, t(13), -1)}
              <circle cx="34" cy="31" r="10" fill={c.blobs[1]} />
            </g>
            <g>
              {run && rot(70, t(17))}
              <circle cx="14" cy="30" r="8" fill={c.blobs[2]} />
            </g>
            <g>
              {run && rot(250, t(21), -1)}
              <circle cx="24" cy="35" r="5.5" fill={c.blobs[3]} fillOpacity="0.85" />
            </g>
          </g>

          {/* the pulse */}
          <circle cx="24" cy="24" r="9" fill={`url(#${id}-core)`}>
            {run && <animate attributeName="r" values="8;11;8;9.5;8" keyTimes="0;0.14;0.3;0.46;1" dur={beat} repeatCount="indefinite" />}
            {run && <animate attributeName="opacity" values="0.7;1;0.7;0.9;0.7" keyTimes="0;0.14;0.3;0.46;1" dur={beat} repeatCount="indefinite" />}
          </circle>
        </g>
      </g>

      {/* a spark circling while Sen thinks */}
      {run && thinking && (
        <g>
          {rot(0, "2.2s")}
          <circle cx="24" cy="-2" r="1.6" fill={c.spark} />
          <circle cx="24" cy="50" r="1.1" fill={c.spark} fillOpacity="0.8" />
        </g>
      )}
      {!run && thinking && <circle cx="42" cy="6" r="2" fill={c.spark} className="sen-bulb" />}

      {happy && (
        <g fill={c.spark}>
          {[[44, 6], [3, 10], [46, 38]].map(([x, y], i) => (
            <path key={x} transform={`translate(${x} ${y})`} d="M0 -3 .8 -.8 3 0 .8 .8 0 3-.8 .8-3 0-.8-.8Z">
              {run && <animate attributeName="opacity" values="0;1;0" dur="2.2s" begin={`${i * 0.7}s`} repeatCount="indefinite" />}
            </path>
          ))}
        </g>
      )}
    </svg>
  );
}
