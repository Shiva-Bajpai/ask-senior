"use client";

import { useSyncExternalStore } from "react";
import { readHomeState, subscribeHomeState } from "../home-state";
import { ATTEMPTED, INITIAL_SOLVED } from "./data";

// The "New" platform view starts with nothing solved or attempted. The other views keep the sample progress.
const SAMPLE: ReadonlySet<string> = new Set(INITIAL_SOLVED);
const NONE: ReadonlySet<string> = new Set();
let sampleSolved: ReadonlySet<string> = SAMPLE;
let freshSolved: ReadonlySet<string> = NONE;
const listeners = new Set<() => void>();

const isFresh = () => readHomeState() === "new";
const current = () => (isFresh() ? freshSolved : sampleSolved);
const set = (next: ReadonlySet<string>) => {
  if (isFresh()) freshSolved = next;
  else sampleSolved = next;
  listeners.forEach((l) => l());
};

export const practice = {
  solve(id: string) {
    if (current().has(id)) return;
    set(new Set(current()).add(id));
  },
  toggle(id: string) {
    const next = new Set(current());
    if (next.has(id)) next.delete(id);
    else next.add(id);
    set(next);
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

export function useSolved() {
  return useSyncExternalStore(subscribe, current, () => SAMPLE);
}

/** Problems the learner opened but did not finish. Nobody has, in the New view. */
export const isAttempted = (id: string) => !isFresh() && ATTEMPTED.includes(id);
export const useAttempted = () => {
  const fresh = useSyncExternalStore(subscribe, isFresh, () => false);
  return (id: string) => !fresh && ATTEMPTED.includes(id);
};
