"use client";

import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { CONTEST_BY_ID, FEATURED_ID, times } from "./contests-data";

// What the learner has done around contests: which rounds they registered for, their pre-contest checklist and
// how they planned to split their time. Kept in localStorage.

type State = { registered: string[]; checks: Record<string, string[]>; split: Record<string, number[]> };

const KEY = "as-contests-v1";
const EMPTY: State = { registered: [], checks: {}, split: {} };
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: State = EMPTY;
let memoryOnly = false;

function read(): State {
  if (memoryOnly) return cached;
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {
    return cached;
  }
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? { ...EMPTY, ...(JSON.parse(raw) as Partial<State>) } : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: State) {
  cached = next;
  cachedRaw = JSON.stringify(next);
  try {
    localStorage.setItem(KEY, cachedRaw);
  } catch {
    memoryOnly = true;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

export const contestsStore = {
  toggleRegistered(id: string) {
    const s = read();
    write({ ...s, registered: s.registered.includes(id) ? s.registered.filter((x) => x !== id) : [...s.registered, id] });
  },
  toggleCheck(id: string, key: string) {
    const s = read();
    const now = s.checks[id] ?? [];
    write({ ...s, checks: { ...s.checks, [id]: now.includes(key) ? now.filter((x) => x !== key) : [...now, key] } });
  },
  setSplit(id: string, split: number[]) {
    const s = read();
    write({ ...s, split: { ...s.split, [id]: split } });
  },
};

export const useContestState = () => useSyncExternalStore(subscribe, read, () => EMPTY);

// A clock that ticks every second. The server render uses a fixed noon so nothing flickers on load.
const tickers = new Set<() => void>();
let tick: ReturnType<typeof setInterval> | undefined;
function subscribeTick(onChange: () => void) {
  tickers.add(onChange);
  tick ??= setInterval(() => tickers.forEach((l) => l()), 1000);
  return () => {
    tickers.delete(onChange);
    if (!tickers.size && tick) {
      clearInterval(tick);
      tick = undefined;
    }
  };
}
const second = () => Math.floor(Date.now() / 1000);

/** Whole seconds since 1970, ticking every second. Zero on the server, so callers can show a fixed time first. */
export const useSeconds = () => useSyncExternalStore(subscribeTick, second, () => 0);
const SERVER_NOON = new Date(2026, 10, 29, 12, 0);

/**
 * The time the contest screens run on. Add ?clock=live or ?clock=results to the URL to preview a round that is under way
 * or finished, without waiting for the real time. `today` stays the real date so the schedule keeps its shape.
 */
export function useContestClock(refId: string = FEATURED_ID) {
  const sec = useSyncExternalStore(subscribeTick, second, () => 0);
  const preview = useSearchParams().get("clock");
  // The second the page opened, so a preview clock starts at its target and runs on from there.
  const [opened] = useState(second);
  if (!sec) return { now: SERVER_NOON, today: SERVER_NOON, preview: null as null | string };
  const real = new Date(sec * 1000);
  const ref = CONTEST_BY_ID[refId];
  if (!ref || (preview !== "live" && preview !== "results")) return { now: real, today: real, preview: null };
  const { start, end } = times(ref, real);
  const target = preview === "live" ? start.getTime() + 37 * 60_000 : end.getTime() + 6 * 60_000;
  return { now: new Date(target + (sec - opened) * 1000), today: real, preview };
}
