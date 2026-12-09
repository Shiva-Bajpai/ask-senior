"use client";

import { useSyncExternalStore } from "react";
import { readHomeState, subscribeHomeState } from "../home-state";

const INITIAL: Readonly<Record<string, number>> = { "big-o": 100, "arrays-memory": 75, hashing: 75 };
const NONE: Readonly<Record<string, number>> = {};
let sample: Readonly<Record<string, number>> = INITIAL;
let fresh: Readonly<Record<string, number>> = NONE; // the "New" view: no quiz taken yet
const listeners = new Set<() => void>();

const current = () => (readHomeState() === "new" ? fresh : sample);

export const quizStore = {
  record(id: string, pct: number) {
    const cur = current();
    const next = { ...cur, [id]: Math.max(cur[id] ?? 0, pct) };
    if (readHomeState() === "new") fresh = next;
    else sample = next;
    listeners.forEach((l) => l());
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  const off = subscribeHomeState(l);
  return () => {
    listeners.delete(l);
    off();
  };
};

export function useScores() {
  return useSyncExternalStore(subscribe, current, () => INITIAL);
}
