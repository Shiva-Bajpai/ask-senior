"use client";

import { useSyncExternalStore } from "react";
import { readHomeState, subscribeHomeState } from "../home-state";

// Where each Sen session was left, so closing the tab never costs the learner their place or their answers.
// Local for now; this is the shape a backend "session" record would take.

export type Snap = {
  slug: string;
  title: string;
  module: string;
  /** Number of steps in the lesson, for "step 4 of 9". */
  total: number;
  /** Everything the thread had on screen (JSON, so it survives a reload). */
  items: unknown[];
  idc: number;
  cursor: number;
  progress: number;
  stepNotes: Record<number, string>;
  skippedSteps: number[];
  delivered: number[];
  skipText: boolean;
  score: number;
  lastStep: number;
  awaiting: string;
  resume: string;
  /** Answers given inside widgets (calibration, predictions, quiz progress, code drafts), keyed by item id. */
  memo: Record<string, Record<string, unknown>>;
  at: number;
  done: boolean;
};

const KEY = "as-resume-v1";
const NEW_KEY = "as-resume-new-v1"; // the "New" platform view keeps its own slot
const listeners = new Set<() => void>();
const keyNow = () => (readHomeState() === "new" ? NEW_KEY : KEY);

const EMPTY: Record<string, Snap> = {};
let cachedKey = "";
let cachedRaw: string | null | undefined;
let cached: Record<string, Snap> = EMPTY;

function readAll(): Record<string, Snap> {
  const key = keyNow();
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(key);
  } catch {}
  if (key === cachedKey && raw === cachedRaw) return cached;
  cachedKey = key;
  cachedRaw = raw;
  try {
    cached = raw ? (JSON.parse(raw) as Record<string, Snap>) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function writeAll(next: Record<string, Snap>) {
  try {
    localStorage.setItem(keyNow(), JSON.stringify(next));
  } catch {
    // storage blocked or full: keep it for this tab only
    cachedKey = keyNow();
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

export const resume = {
  load(slug: string): Snap | null {
    return readAll()[slug] ?? null;
  },
  save(snap: Snap) {
    const all = { ...readAll(), [snap.slug]: snap };
    // keep the few most recent, so the store never grows without bound
    const keep = Object.values(all)
      .sort((a, b) => b.at - a.at)
      .slice(0, 12);
    writeAll(Object.fromEntries(keep.map((s) => [s.slug, s])));
  },
  clear(slug: string) {
    const { [slug]: _gone, ...rest } = readAll();
    void _gone;
    writeAll(rest);
  },
};

/** Sessions that were started and not finished, most recent first. */
export function useResumable(): Snap[] {
  const all = useSyncExternalStore(subscribe, readAll, () => EMPTY);
  return Object.values(all)
    .filter((s) => !s.done && s.items.length > 1)
    .sort((a, b) => b.at - a.at);
}

export function ago(at: number, now = Date.now()) {
  const m = Math.max(0, Math.round((now - at) / 60_000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
