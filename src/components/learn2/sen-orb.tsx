"use client";

import { SenLive, type SenTone } from "../sen-live";
import { SenMark } from "../ui";
import "./learn2.css";

export type OrbState = "idle" | "thinking" | "searching" | "speaking" | "cheer";

const CONFETTI = [
  ["#00a3ff", -34, -30], ["#6d7cff", 30, -36], ["#c06cf0", 44, -4], ["#38bdf8", -44, 2],
  ["#f59e0b", 20, 34], ["#c06cf0", -24, 38], ["#6d7cff", 4, -44], ["#00a3ff", 40, 26],
] as const;

/**
 * Sen's presence everywhere in the learning experience. It is the same Sen as the rest of the app (the glasses mark),
 * not a second assistant: calm when idle, glint spinning while it thinks or searches, a soft glow while it talks, and a hop with confetti when pleased. No mouth: that's how Sen looks everywhere.
 */
export function SenOrb({ size = 36, state = "idle", className, tone }: { size?: number; state?: OrbState; className?: string; tone?: SenTone }) {
  const working = state === "thinking" || state === "searching";
  return (
    <span aria-hidden="true" data-state={state} className={`l2-sen ${className ?? ""}`} style={{ width: size, height: size }}>
      {working || size < 24 ? <SenMark size={size} thinking={working} /> : <SenLive size={size} mood="focus" tone={tone} />}
      {state === "cheer" && (
        <span className="l2-burst">
          {CONFETTI.map(([c, x, y], i) => (
            <i key={i} style={{ ["--c" as string]: c, ["--x" as string]: `${x * (size / 30)}px`, ["--y" as string]: `${y * (size / 30)}px`, ["--d" as string]: `${i * 25}ms` }} />
          ))}
        </span>
      )}
    </span>
  );
}
