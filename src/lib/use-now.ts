"use client";

import { useSyncExternalStore } from "react";

// A calm clock for screens that show today's date or time left: it re-reads every 30 seconds.
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | undefined;

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  timer ??= setInterval(() => listeners.forEach((l) => l()), 30_000);
  return () => {
    listeners.delete(onChange);
    if (!listeners.size && timer) {
      clearInterval(timer);
      timer = undefined;
    }
  };
}

const minute = () => Math.floor(Date.now() / 60_000);

/** The current time, to the minute. Before the browser takes over (server render) it is a fixed noon so nothing flickers. */
export function useNow(): Date {
  const m = useSyncExternalStore(subscribe, minute, () => 0);
  return m ? new Date(m * 60_000) : new Date(2026, 10, 29, 12, 0);
}
