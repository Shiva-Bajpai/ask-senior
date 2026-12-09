"use client";

import { useSyncExternalStore } from "react";
import type { Answer, Config } from "./data";

// `cfg` and `answers` let a past round be reopened or retaken. Older entries saved without them still list fine.
export type PastInterview = { id: string; at: number; role: string; company: string; score: number; questions: number; gaps: string[]; cfg?: Config; answers?: Answer[] };

const KEY = "senior.interviews.v1";
const EMPTY: PastInterview[] = [];
const listeners = new Set<() => void>();
let cache: PastInterview[] | null = null;

function read(): PastInterview[] {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? (JSON.parse(raw) as PastInterview[]) : EMPTY;
  } catch {
    cache = EMPTY;
  }
  return cache;
}

function save(next: PastInterview[]) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export const interviewHistory = {
  remove(id: string) {
    save(read().filter((p) => p.id !== id));
  },
  add(item: PastInterview) {
    const next = [item, ...read().filter((p) => p.id !== item.id)].slice(0, 20);
    cache = next;
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  },
};

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

export function usePastInterviews() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
