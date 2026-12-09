// The glass-marble orb version of Sen, kept as a reference. Not used anywhere. The current Sen is sen-character.tsx.
"use client";

import { useId } from "react";

export type SenGlassOrbMood = "focus" | "excited" | "wave" | "happy";

/**
 * Sen as a living orb: no face, no body. Colour drifts slowly inside a glass sphere, it breathes while
 * you work, spins up when it thinks, and warms when it is pleased. Calm, alive, and unmistakably Sen.
 */
export function SenCharacterGlassOrb({ size = 40, mood = "focus", run = false, thinking = false }: { size?: number; mood?: SenGlassOrbMood; run?: boolean; thinking?: boolean }) {
  const id = useId().replace(/:/g, "");
  const happy = mood === "happy";
  const fast = thinking || mood === "excited";
  const spin = (s: number) => `${(fast ? s * 0.45 : s).toFixed(1)}s`;

  const breathe = mood === "excited" ? { v: "1;1.09;1;1.04;1", d: "1.5s" } : { v: "1;1.045;1", d: thinking ? "1.4s" : "4.2s" };

  const rot = (from: number, dur: string, dir = 1) => (
    <animateTransform attributeName="transform" type="rotate" from={`${from} 24 24`} to={`${from + 360 * dir} 24 24`} dur={dur} repeatCount="indefinite" />
  );

  return (
    <svg viewBox="-5 -5 58 58" width={size} height={size} aria-hidden="true" className="shrink-0 overflow-visible" style={{ filter: "drop-shadow(0 2px 5px rgb(109 124 255 / 0.45))" }}>
      <defs>
        <radialGradient id={`${id}-glow`}>
          <stop offset="0.45" stopColor="#7c8cff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#7c8cff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-base`} cx="0.38" cy="0.3" r="0.85">
          <stop offset="0" stopColor="#a9c4ff" />
          <stop offset="0.5" stopColor="#5f6ff2" />
          <stop offset="1" stopColor="#3a22b8" />
        </radialGradient>
        <radialGradient id={`${id}-cyan`}>
          <stop offset="0" stopColor="#36e2ff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#36e2ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-pink`}>
          <stop offset="0" stopColor="#ff7ad9" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ff7ad9" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-gold`}>
          <stop offset="0" stopColor="#ffd27a" stopOpacity={happy ? 0.95 : 0.55} />
          <stop offset="1" stopColor="#ffd27a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${id}-depth`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.62" stopColor="#1d0f6b" stopOpacity="0" />
          <stop offset="1" stopColor="#1d0f6b" stopOpacity="0.55" />
        </radialGradient>
        <radialGradient id={`${id}-gloss`}>
          <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <clipPath id={`${id}-clip`}>
          <circle cx="24" cy="24" r="17" />
        </clipPath>
      </defs>

      {/* halo */}
      <circle cx="24" cy="24" r="26" fill={`url(#${id}-glow)`}>
        {run && <animate attributeName="opacity" values="0.7;1;0.7" dur={thinking ? "1.2s" : "4.2s"} repeatCount="indefinite" />}
      </circle>

      <g>
        {run && <animateTransform attributeName="transform" type="translate" values="0 0;0 0;0 0" dur="1s" repeatCount="indefinite" />}
        <g style={{ transformOrigin: "24px 24px", transformBox: "view-box" }}>
          {run && <animateTransform attributeName="transform" type="scale" values={breathe.v.split(";").map((v) => `${v} ${v}`).join(";")} dur={breathe.d} repeatCount="indefinite" additive="sum" />}

          <circle cx="24" cy="24" r="17" fill={`url(#${id}-base)`} />

          {/* colour drifting inside the glass */}
          <g clipPath={`url(#${id}-clip)`}>
            <g>
              {run && rot(0, spin(16))}
              <circle cx="24" cy="12" r="14" fill={`url(#${id}-cyan)`} />
            </g>
            <g>
              {run && rot(120, spin(22), -1)}
              <circle cx="35" cy="32" r="13" fill={`url(#${id}-pink)`} />
            </g>
            <g>
              {run && rot(240, spin(28))}
              <circle cx="14" cy="31" r="11" fill={`url(#${id}-gold)`} />
            </g>
            <circle cx="24" cy="24" r="17" fill={`url(#${id}-depth)`} />
          </g>

          {/* glass */}
          <ellipse cx="18" cy="15.5" rx="8.5" ry="4.6" transform="rotate(-28 18 15.5)" fill={`url(#${id}-gloss)`} />
          <circle cx="30.5" cy="33" r="1.1" fill="#fff" fillOpacity="0.55" />
          <circle cx="24" cy="24" r="16.6" fill="none" stroke="#fff" strokeOpacity="0.4" strokeWidth="0.8" />
        </g>
      </g>

      {/* a spark circling while Sen thinks or waves hello */}
      {run && (thinking || mood === "wave") && (
        <g>
          {rot(0, thinking ? "1.6s" : "3.2s")}
          <circle cx="24" cy="-1" r="2.2" fill="#ffe7a8" fillOpacity="0.35" />
          <circle cx="24" cy="-1" r="1.1" fill="#fff6d6" />
        </g>
      )}
      {!run && thinking && <circle cx="43" cy="5" r="2.2" fill="#ffe7a8" className="sen-bulb" />}

      {happy && (
        <g fill="#ffd27a">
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
