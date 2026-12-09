"use client";

import { useId } from "react";

export type SenMood = "focus" | "excited" | "wave" | "happy";
import type { SenState } from "./sen-states";
export type { SenState };
export type SenTone = "aurora" | "ember" | "mint" | "ocean" | "sunset" | "pearl";

type Palette = { top: string; mid: string; low: string; bottom: string; glow: string; cheek: string };

// Soft pastel puffs. "aurora" is the default cloud (sky blue into pink); the others shift the same idea warm or cool.
const TONES: Record<SenTone, Palette> = {
  aurora: { top: "#74c6ff", mid: "#8eb2ff", low: "#bba6f4", bottom: "#ff9fd0", glow: "#ff8fc6", cheek: "#ff8fb8" },
  ember: { top: "#ffc980", mid: "#ffa98c", low: "#ff8fa3", bottom: "#ff7fb0", glow: "#ff7aa8", cheek: "#ff6f9a" },
  mint: { top: "#7fe8d0", mid: "#86d6ee", low: "#a5c4f5", bottom: "#d3a8f4", glow: "#c8a2f3", cheek: "#ff9fc0" },
  ocean: { top: "#6ab6ff", mid: "#7f9cff", low: "#9a8cf5", bottom: "#c690f0", glow: "#c486f0", cheek: "#ff9fc8" },
  sunset: { top: "#ffd08a", mid: "#ffa6a6", low: "#f59ac8", bottom: "#c58bf0", glow: "#f08ac4", cheek: "#ff7fa6" },
  pearl: { top: "#f4f7ff", mid: "#e3e9fb", low: "#dcd6f6", bottom: "#f6cfe6", glow: "#f3bddc", cheek: "#ffb0cc" },
};

// The body is a union of circles so the outline scallops like a cloud.
const LOBES: [number, number, number][] = [
  [24, 25, 14.5],
  [24, 12.8, 8.2],
  [13.6, 17.2, 8.4],
  [34.4, 17.2, 8.4],
  [9.6, 28, 7.6],
  [38.4, 28, 7.6],
  [16.4, 36.2, 8.2],
  [31.6, 36.2, 8.2],
  [24, 38.6, 7.4],
];

const SPLINE = "0.45 0 0.55 1";

/**
 * Sen as a soft little cloud: a pastel puff with big glossy eyes and no mouth. It floats, blinks and looks
 * around; it squints with joy when pleased and looks up when it thinks.
 */
export function SenCharacter({ size = 40, mood = "focus", run = false, thinking = false, tone = "aurora", state }: { size?: number; mood?: SenMood; run?: boolean; thinking?: boolean; tone?: SenTone; state?: SenState }) {
  const id = useId().replace(/:/g, "");
  const c = TONES[tone];
  const st: SenState = state ?? (thinking ? "thinking" : mood === "happy" ? "celebrating" : "idle");
  thinking = st === "thinking";
  const happy = st === "celebrating" || (!state && mood === "happy");
  const excited = !state && mood === "excited";
  const sleeping = st === "sleeping";
  const rich = size >= 28; // props around the cloud only when there is room to read them

  const float =
    st === "celebrating"
      ? { type: "translate", values: "0 0;0 -4.5;0 0;0 -2;0 0", keyTimes: "0;0.3;0.55;0.75;1", dur: "1s", spline: false }
      : sleeping
        ? { type: "translate", values: "0 0;0 0.8;0 0", keyTimes: "0;0.5;1", dur: "4.8s", spline: true }
        : st === "confused"
          ? { type: "rotate", values: "-6 24 44;6 24 44;-6 24 44", keyTimes: "0;0.5;1", dur: "1.8s", spline: true }
          : st === "working"
            ? { type: "translate", values: "0 0;0 -0.6;0 0;0 -0.4;0 0", keyTimes: "0;0.25;0.5;0.75;1", dur: "0.8s", spline: false }
            :
    excited
      ? { type: "translate", values: "0 0;0 -3;0 0;0 -1.2;0 0", keyTimes: "0;0.3;0.55;0.75;1", dur: "1.3s", spline: false }
      : mood === "wave"
        ? { type: "rotate", values: "-5 24 44;5 24 44;-5 24 44", keyTimes: "0;0.5;1", dur: "2.8s", spline: true }
        : { type: "translate", values: "0 0;0 -1.8;0 0", keyTimes: "0;0.5;1", dur: "3.6s", spline: true };

  // where the pupils sit for each state
  const base = { idle: [0.5, 0.4], listening: [0, -0.2], thinking: [1.1, -1.6], searching: [0, 0], working: [0, 1.6], speaking: [0, 0.2], celebrating: [0, 0], confused: [1.2, -0.6], sleeping: [0, 0] }[st];
  const look = `translate(${base[0]} ${base[1]})`;
  const wide = st === "listening" || excited ? 1.12 : st === "sleeping" ? 1 : 1;

  const eye = (cx: number, i: number) => {
    if (happy) {
      return <path key={cx} d={`M${cx - 3.2} 25.6q3.2-5.2 6.4 0`} fill="none" stroke="#1b1b2f" strokeWidth="2.2" strokeLinecap="round" />;
    }
    if (sleeping) {
      return <path key={cx} d={`M${cx - 3.4} 24q3.4 3 6.8 0`} fill="none" stroke="#1b1b2f" strokeWidth="2.1" strokeLinecap="round" />;
    }
    const squint = st === "working" ? 0.62 : 1;
    // confused: one eye bigger than the other
    const sc = st === "confused" ? (i === 0 ? 1.12 : 0.82) : wide;
    return (
      <g key={cx} transform={`translate(${cx} 23.6) scale(${sc} ${sc * squint})`}>
        {run && st !== "searching" && <animateTransform attributeName="transform" type="scale" values="1 1;1 1;1 0.08;1 1" keyTimes="0;0.95;0.972;1" dur={st === "working" ? "2.6s" : "5s"} repeatCount="indefinite" additive="sum" />}
        <ellipse rx="4.6" ry="5.5" fill="#fff" />
        <ellipse rx="4.6" ry="5.5" fill="none" stroke="#9fb6e8" strokeOpacity="0.35" strokeWidth="0.5" />
        <g transform={look}>
          {run && st === "searching" && (
            <animateTransform attributeName="transform" type="translate" values="-1.8 0;1.8 0;-1.8 0" dur="1.4s" repeatCount="indefinite" calcMode="spline" keySplines={`${SPLINE};${SPLINE}`} keyTimes="0;0.5;1" />
          )}
          {run && st === "idle" && (
            <animateTransform attributeName="transform" type="translate" values="0.6 0.4;1.5 0.8;1.5 0.8;-1.2 0.5;-1.2 0.5;0.6 0.4" keyTimes="0;0.2;0.42;0.6;0.82;1" dur="10s" repeatCount="indefinite" calcMode="spline" keySplines={Array(5).fill(SPLINE).join(";")} />
          )}
          <ellipse cx="0.5" cy="0.8" rx={excited || st === "listening" ? 2.7 : 2.4} ry={excited || st === "listening" ? 3.9 : 3.5} fill="#15152a" />
          <ellipse cx="1.3" cy="-0.7" rx="0.85" ry="1" fill="#fff" />
          <circle cx="-0.7" cy="2.1" r="0.4" fill="#fff" fillOpacity="0.7" />
        </g>
      </g>
    );
  };

  return (
    <svg viewBox="0 0 48 48" width={size} height={size} aria-hidden="true" className="shrink-0 overflow-visible">
      <defs>
        <linearGradient id={`${id}-body`} gradientUnits="userSpaceOnUse" x1="24" y1="4" x2="24" y2="46">
          <stop offset="0" stopColor={c.top} />
          <stop offset="0.48" stopColor={c.mid} />
          <stop offset="0.74" stopColor={c.low} />
          <stop offset="1" stopColor={c.bottom} />
        </linearGradient>
        <filter id={`${id}-blur`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3.2" />
        </filter>
        <filter id={`${id}-soft`} x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.4" />
        </filter>
        <clipPath id={`${id}-clip`}>
          {LOBES.map(([x, y, r], i) => (
            <circle key={i} cx={x} cy={y} r={r} />
          ))}
        </clipPath>
      </defs>

      {/* soft ground shadow */}
      <ellipse cx="24" cy="46" rx="12.5" ry="1.7" fill="#6b82d8" fillOpacity="0.28" filter={`url(#${id}-soft)`}>
        {run && <animate attributeName="rx" values="12.5;11;12.5" dur={float.dur} repeatCount="indefinite" />}
      </ellipse>

      <g>
        {run && (
          <animateTransform
            attributeName="transform"
            type={float.type}
            values={float.values}
            keyTimes={float.keyTimes}
            dur={float.dur}
            repeatCount="indefinite"
            {...(float.spline ? { calcMode: "spline", keySplines: `${SPLINE};${SPLINE}` } : {})}
          />
        )}
        <g transform="translate(24 44)">
          <g>
            {run && <animateTransform attributeName="transform" type="scale" values="1 1;1.025 0.975;1 1" dur={float.dur} repeatCount="indefinite" />}
            <g transform="translate(-24 -44)">
              {/* body */}
              {LOBES.map(([x, y, r], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill={`url(#${id}-body)`} />
              ))}

              {/* inner light, clipped to the body */}
              <g clipPath={`url(#${id}-clip)`}>
                <ellipse cx="24" cy="41" rx="13" ry="7.5" fill={c.glow} fillOpacity="0.85" filter={`url(#${id}-blur)`} />
                <ellipse cx="17" cy="11.5" rx="9" ry="4.6" fill="#fff" fillOpacity="0.6" filter={`url(#${id}-blur)`} />
                <ellipse cx="38" cy="22" rx="3" ry="7" fill="#fff" fillOpacity="0.14" filter={`url(#${id}-soft)`} />
              </g>

              {/* cheeks when pleased */}
              {(happy || excited) && (
                <>
                  <ellipse cx="11.6" cy="30.2" rx="3" ry="1.9" fill={c.cheek} fillOpacity="0.6" filter={`url(#${id}-soft)`} />
                  <ellipse cx="36.4" cy="30.2" rx="3" ry="1.9" fill={c.cheek} fillOpacity="0.6" filter={`url(#${id}-soft)`} />
                </>
              )}

              {/* mouth: only when speaking */}
              {st === "speaking" && (
                <ellipse cx="24" cy="33.6" rx="2.6" ry="1.2" fill="#2a2347">
                  {run && <animate attributeName="ry" values="0.5;2.2;0.8;2.6;0.5" dur="0.7s" repeatCount="indefinite" />}
                  {run && <animate attributeName="rx" values="2;3;2.4;3.2;2" dur="0.7s" repeatCount="indefinite" />}
                </ellipse>
              )}
              {/* eyes */}
              {eye(17.2, 0)}
              {eye(30.8, 1)}
            </g>
          </g>
        </g>
      </g>

      {/* props that tell you what Sen is doing */}
      {thinking && (
        <g fill="#dbe7ff" stroke="#7da2f0" strokeWidth="0.7">
          <circle className="sen-dot" cx="39.5" cy="10" r="1.8" />
          <circle className="sen-dot" style={{ animationDelay: "0.25s" }} cx="43.5" cy="5.5" r="2.4" />
          <circle className="sen-dot" style={{ animationDelay: "0.5s" }} cx="47.5" cy="0.8" r="3" />
        </g>
      )}

      {st === "searching" && (
        <g>
          {run && <animateTransform attributeName="transform" type="translate" values="-9 2;6 -2;-9 2" dur="2.8s" repeatCount="indefinite" calcMode="spline" keySplines={`${SPLINE};${SPLINE}`} keyTimes="0;0.5;1" />}
          <circle cx="36" cy="33" r="6" fill="#bfe3ff" fillOpacity="0.3" stroke="#2b7de9" strokeWidth="2" />
          <path d="M40.4 37.6l5 5" stroke="#2b7de9" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M33.4 30.6a4 4 0 0 1 3-1.4" fill="none" stroke="#fff" strokeWidth="1.2" strokeLinecap="round" />
        </g>
      )}

      {st === "working" && (
        <g>
          <g fill="none" stroke="#2b7de9" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M33 5l-3.4 3.4L33 11.8" />
            <path d="M41 5l3.4 3.4L41 11.8" />
            <path d="M38.6 3.6l-3.2 9.6" />
            {run && <animate attributeName="opacity" values="0.5;1;0.5" dur="1s" repeatCount="indefinite" />}
          </g>
          {[[5, 6], [8, 13], [2, 15]].map(([x, y], i) => (
            <path key={i} transform={`translate(${x} ${y})`} d="M0 -2.4 .6 -.6 2.4 0 .6 .6 0 2.4-.6 .6-2.4 0-.6-.6Z" fill="#ffc247">
              {run && <animate attributeName="opacity" values="0;1;0" dur="0.9s" begin={`${i * 0.3}s`} repeatCount="indefinite" />}
            </path>
          ))}
        </g>
      )}

      {st === "listening" && (
        <g fill="none" stroke={c.top} strokeWidth="1.6" strokeLinecap="round">
          {[0, 1].map((k) => (
            <g key={k}>
              <path d="M3.2 21q-2.4 3.4 0 6.8" opacity="0.9">{run && <animate attributeName="opacity" values="0;0.9;0" dur="1.4s" begin={`${k * 0.45}s`} repeatCount="indefinite" />}</path>
              <path d="M44.8 21q2.4 3.4 0 6.8" opacity="0.9">{run && <animate attributeName="opacity" values="0;0.9;0" dur="1.4s" begin={`${k * 0.45}s`} repeatCount="indefinite" />}</path>
            </g>
          ))}
          <path d="M0.4 18.4q-4.6 6.6 0 13.2" opacity="0.5" />
          <path d="M47.6 18.4q4.6 6.6 0 13.2" opacity="0.5" />
        </g>
      )}

      {st === "confused" && (
        <text x="35" y="9" fontSize="13" fontWeight="700" fill="#2b7de9" fontFamily="system-ui, sans-serif">
          ?{run && <animate attributeName="opacity" values="0.4;1;0.4" dur="1.2s" repeatCount="indefinite" />}
        </text>
      )}

      {sleeping && (
        <g fill="#8aa6e6" fontFamily="system-ui, sans-serif" fontWeight="700">
          {[[34, 12, 8], [40, 6, 10], [45, 0, 12]].map(([x, y, f], i) => (
            <text key={i} x={x} y={y} fontSize={f}>
              z{run && <animate attributeName="opacity" values="0;1;0" dur="2.4s" begin={`${i * 0.6}s`} repeatCount="indefinite" />}
            </text>
          ))}
        </g>
      )}

      {st === "celebrating" && rich && (
        <g>
          {[["#ff8fb8", 6, 8], ["#74c6ff", 42, 6], ["#ffc247", 3, 22], ["#8ee0a8", 45, 20], ["#bba6f4", 14, 2], ["#ff8fb8", 34, 1]].map(([col, x, y], i) => (
            <rect key={i} x={x as number} y={y as number} width="2.6" height="4.2" rx="0.8" fill={col as string} transform={`rotate(${i * 37} ${x} ${y})`}>
              {run && <animate attributeName="opacity" values="0;1;1;0" dur="1.4s" begin={`${i * 0.18}s`} repeatCount="indefinite" />}
              {run && <animateTransform attributeName="transform" type="translate" additive="sum" values="0 -2;0 5" dur="1.4s" begin={`${i * 0.18}s`} repeatCount="indefinite" />}
            </rect>
          ))}
        </g>
      )}

      {happy && st !== "celebrating" && (
        <g fill="#ffd89a">
          {[[44, 8], [3, 10]].map(([x, y], i) => (
            <path key={x} transform={`translate(${x} ${y})`} d="M0 -3 .8 -.8 3 0 .8 .8 0 3-.8 .8-3 0-.8-.8Z">
              {run && <animate attributeName="opacity" values="0;1;0" dur="2.2s" begin={`${i * 0.8}s`} repeatCount="indefinite" />}
            </path>
          ))}
        </g>
      )}
    </svg>
  );
}
