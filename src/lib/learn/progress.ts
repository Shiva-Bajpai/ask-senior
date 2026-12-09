"use client";

import { useSyncExternalStore } from "react";
import { readHomeState, subscribeHomeState } from "../home-state";

export type Pace = { level: "new" | "some" | "strong"; minutes: 20 | 40 | 60; goal: "exams" | "placements" | "contests" };
export type Note = { id: string; text: string; at: number; from?: string };

export type LearnState = {
  started: boolean;
  pace: Pace | null;
  done: string[]; // lesson slugs
  scores: Record<string, number>; // lesson slug -> best quiz score (0-3)
  checks: Record<string, boolean>; // inline checkpoint id -> answered correctly
  notes: Record<string, Note[]>;
  xp: number;
  duels: { wins: number; played: number };
};

const EMPTY: LearnState = { started: false, pace: null, done: [], scores: {}, checks: {}, notes: {}, xp: 0, duels: { wins: 0, played: 0 } };
const KEY = "as-learn-v1";
// The "New" platform view keeps its own slot so it always starts from zero.
const NEW_KEY = "as-learn-new-v1";
const listeners = new Set<() => void>();
const keyNow = () => (readHomeState() === "new" ? NEW_KEY : KEY);

let cachedRaw: string | null | undefined;
let cachedKey = "";
let cached: LearnState = EMPTY;

function read(): LearnState {
  const key = keyNow();
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  if (key === cachedKey && raw === cachedRaw) return cached;
  cachedKey = key;
  cachedRaw = raw;
  try {
    cached = raw ? { ...EMPTY, ...JSON.parse(raw) } : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: LearnState) {
  try {
    localStorage.setItem(keyNow(), JSON.stringify(next));
  } catch {
    // storage blocked: keep state in memory for this session
    cachedRaw = undefined;
    cached = next;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  const off = subscribeHomeState(onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
    off();
  };
}

export const learn = {
  start(pace: Pace) {
    write({ ...read(), started: true, pace });
  },
  reset() {
    write(EMPTY);
  },
  check(id: string, ok: boolean) {
    const s = read();
    if (s.checks[id]) return;
    write({ ...s, checks: { ...s.checks, [id]: ok }, xp: s.xp + (ok ? 5 : 0) });
  },
  finishQuiz(slug: string, score: number) {
    const s = read();
    const first = !s.done.includes(slug);
    const best = Math.max(s.scores[slug] ?? 0, score);
    write({
      ...s,
      started: true,
      done: first ? [...s.done, slug] : s.done,
      scores: { ...s.scores, [slug]: best },
      xp: s.xp + (first ? 20 : 0) + score * 5,
    });
  },
  addNote(slug: string, text: string, from?: string) {
    const s = read();
    const note: Note = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, text, at: Date.now(), from };
    write({ ...s, notes: { ...s.notes, [slug]: [note, ...(s.notes[slug] ?? [])] } });
  },
  removeNote(slug: string, id: string) {
    const s = read();
    write({ ...s, notes: { ...s.notes, [slug]: (s.notes[slug] ?? []).filter((n) => n.id !== id) } });
  },
  duel(won: boolean) {
    const s = read();
    write({ ...s, xp: s.xp + (won ? 30 : 10), duels: { wins: s.duels.wins + (won ? 1 : 0), played: s.duels.played + 1 } });
  },
};

export function useLearn() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}
