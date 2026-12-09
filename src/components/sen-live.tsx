"use client";

import { useSyncExternalStore } from "react";
import { SenCharacter, type SenMood, type SenState, type SenTone } from "./sen-character";

export type { SenMood, SenState, SenTone };

const reducedQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(onChange: () => void) {
  const mq = window.matchMedia(reducedQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

/** Sen, alive: bobs, blinks, looks around. Shows a small presence dot. */
export function SenLive({ mood = "focus", size = 44, tone, state }: { mood?: SenMood; size?: number; tone?: SenTone; state?: SenState }) {
  const reduced = useSyncExternalStore(
    subscribeMotion,
    () => window.matchMedia(reducedQuery).matches,
    () => true,
  );
  const dot = Math.min(8, Math.max(4, Math.round(size * 0.11)));
  return (
    <span className="relative inline-block shrink-0" style={{ width: size, height: size }}>
      <SenCharacter size={size} mood={mood} run={!reduced} tone={tone} state={state} />
      <span className="absolute bottom-[8%] right-[8%] grid place-items-center rounded-full bg-panel" style={{ width: dot + 3, height: dot + 3 }}>
        <span className="relative flex" style={{ width: dot, height: dot }}>
          <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
          <span className="relative inline-flex size-full rounded-full bg-success" />
        </span>
      </span>
    </span>
  );
}
