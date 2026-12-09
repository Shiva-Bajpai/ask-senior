"use client";

import { useSyncExternalStore } from "react";
import { readHomeState, subscribeHomeState } from "../home-state";
import { CONCEPTS, CONCEPT_BY_ID } from "./graph";

// Everything Sen knows about the learner. Local for now; this is the shape the backend profile + event log will take.

export type Goal = "placements" | "contests" | "exams" | "projects" | "curious";
export type Style = "examples" | "theory" | "visual" | "challenge";
export type Minutes = 20 | 40 | 60 | 90;
export type Horizon = 8 | 16 | 24;

export type Profile = {
  name: string;
  goal: Goal;
  minutes: Minutes;
  horizon: Horizon; // weeks until the target (placement season, contest, exam)
  styles: Style[];
};

export type SenEvent = { id: string; at: number; text: string; concept?: string; delta?: number };
export type Note = {
  id: string;
  at: number;
  /** Plain text of the note: what search, quizzes and the notes panel read. */
  text: string;
  concept?: string;
  /** Notebook pages: a title and the rich body. Short notes made in the chat have neither. */
  title?: string;
  html?: string;
  updated?: number;
};

export type PlanEdits = {
  skip: string[]; // stage ids the learner asked to skip
  extra: string[]; // optional stages added (contest tactics, mock rounds…)
  focus?: "interviews" | "fundamentals";
};

export type L2State = {
  profile: Profile | null;
  mastery: Record<string, number>;
  touched: Record<string, number>;
  events: SenEvent[];
  done: string[]; // lesson slugs finished in a Sen session
  notes: Note[];
  plan: PlanEdits;
  xp: number;
};

const EMPTY: L2State = { profile: null, mastery: {}, touched: {}, events: [], done: [], notes: [], plan: { skip: [], extra: [] }, xp: 0 };
const KEY = "as-learn2-v1";
// The "New" platform view keeps its own slot, so a fresh learner starts at zero and the other views keep their data.
const NEW_KEY = "as-learn2-new-v1";
const listeners = new Set<() => void>();

const keyNow = () => (readHomeState() === "new" ? NEW_KEY : KEY);

let cachedRaw: string | null | undefined;
let cachedKey = "";
let cached: L2State = EMPTY;

function read(): L2State {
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

function write(next: L2State) {
  try {
    localStorage.setItem(keyNow(), JSON.stringify(next));
    cachedRaw = undefined; // force re-read so the snapshot identity changes
  } catch {
    // storage blocked: keep state in memory (reads then see raw === null and return `cached`)
    cachedRaw = null;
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

const uid = () => `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const pushEvent = (events: SenEvent[], e: Omit<SenEvent, "id" | "at">) => [{ id: uid(), at: Date.now(), ...e }, ...events].slice(0, 40);

export const l2 = {
  /** Onboarding finished: store who they are and what they said they already know. */
  onboard(profile: Profile, seed: Record<string, number>) {
    const s = read();
    const mastery = { ...s.mastery };
    for (const [id, m] of Object.entries(seed)) mastery[id] = Math.max(mastery[id] ?? 0, m);
    const touched = { ...s.touched };
    Object.keys(seed).forEach((id) => (touched[id] = Date.now()));
    write({
      ...s,
      profile,
      mastery,
      touched,
      events: pushEvent(s.events, { text: `Met ${profile.name}. Goal: ${GOAL_COPY[profile.goal]}. ${Object.keys(seed).length} concepts already on the map.` }),
    });
  },
  /** Move a concept's mastery and leave a trace Sen can talk about later. */
  bump(concept: string, delta: number, why?: string) {
    const s = read();
    const prev = s.mastery[concept] ?? 0;
    const next = clamp(prev + delta);
    write({
      ...s,
      mastery: { ...s.mastery, [concept]: next },
      touched: { ...s.touched, [concept]: Date.now() },
      events: why ? pushEvent(s.events, { text: why, concept, delta: next - prev }) : s.events,
    });
    return { prev, next };
  },
  finishLesson(slug: string, xp = 25) {
    const s = read();
    if (s.done.includes(slug)) return;
    write({ ...s, done: [...s.done, slug], xp: s.xp + xp });
  },
  addNote(text: string, concept?: string, extra?: Partial<Note>) {
    const s = read();
    const id = uid();
    write({ ...s, notes: [{ id, at: Date.now(), text, concept, ...extra }, ...s.notes].slice(0, 200) });
    return id;
  },
  updateNote(id: string, patch: string | Partial<Omit<Note, "id">>) {
    const s = read();
    const p = typeof patch === "string" ? { text: patch } : patch;
    write({ ...s, notes: s.notes.map((n) => (n.id === id ? { ...n, ...p } : n)) });
  },
  removeNote(id: string) {
    const s = read();
    write({ ...s, notes: s.notes.filter((n) => n.id !== id) });
  },
  setPlan(patch: Partial<PlanEdits>, note?: string) {
    const s = read();
    write({ ...s, plan: { ...s.plan, ...patch }, events: note ? pushEvent(s.events, { text: note }) : s.events });
  },
  setMinutes(minutes: Minutes) {
    const s = read();
    if (!s.profile) return;
    write({ ...s, profile: { ...s.profile, minutes }, events: pushEvent(s.events, { text: `Pace changed to ${minutes} minutes a day. Roadmap re-planned.` }) });
  },
  /** Demo helper: pretend a month of learning happened so the brain has something to show. */
  fastForward() {
    const s = read();
    const seed: Record<string, number> = {
      "coding-basics": 0.95, "big-o": 0.88, "cost-reading": 0.8, "space-time": 0.74, arrays: 0.82, "two-pointers": 0.64, "sliding-window": 0.42,
      "hash-maps": 0.3, frequency: 0.16, stacks: 0.22, "prefix-sums": 0.12, recursion: 0.1,
    };
    const now = Date.now();
    const mastery = { ...s.mastery };
    const touched = { ...s.touched };
    for (const [id, m] of Object.entries(seed)) {
      mastery[id] = Math.max(mastery[id] ?? 0, m);
      touched[id] = now - Math.round(Math.random() * 6) * 86_400_000;
    }
    write({
      ...s,
      profile: s.profile ?? { name: "Shiva", goal: "placements", minutes: 40, horizon: 16, styles: ["examples", "visual"] },
      mastery,
      touched,
      done: Array.from(new Set([...s.done, "growth-not-speed", "reading-code-for-cost", "space-and-trade-offs", "arrays-in-memory"])),
      xp: s.xp + 420,
      events: [
        { id: uid(), at: now - 3_600_000, text: "You trace pointer moves faster than you did last week. Two pointers is now getting solid.", concept: "two-pointers", delta: 0.18 },
        { id: uid(), at: now - 86_400_000, text: "Hash maps showed up in two of your mistakes. I'll bring them back before you reach Module 3.", concept: "hash-maps", delta: 0.06 },
        { id: uid(), at: now - 2 * 86_400_000, text: "Space vs time clicked once you saw the memory bill. Solid.", concept: "space-time", delta: 0.22 },
        ...s.events,
      ].slice(0, 40),
    });
  },
  reset() {
    write(EMPTY);
  },
};

export const GOAL_COPY: Record<Goal, string> = {
  placements: "crack placements",
  contests: "compete in contests",
  exams: "ace semester exams",
  projects: "build real projects",
  curious: "learn for the love of it",
};

export function useL2() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Share of the whole map the learner has lit up, 0-100. */
export function mapProgress(mastery: Record<string, number>) {
  const total = CONCEPTS.length;
  const sum = CONCEPTS.reduce((s, c) => s + (mastery[c.id] ?? 0), 0);
  return Math.round((sum / total) * 100);
}

/** Concepts the learner is shaky on that matter most next: lit, but under 0.5, and a prerequisite of something unlit. */
export function shakyConcepts(mastery: Record<string, number>, limit = 3) {
  return CONCEPTS.filter((c) => (mastery[c.id] ?? 0) >= 0.05 && (mastery[c.id] ?? 0) < 0.5)
    .sort((a, b) => (mastery[a.id] ?? 0) - (mastery[b.id] ?? 0))
    .slice(0, limit);
}

export function strongConcepts(mastery: Record<string, number>, limit = 3) {
  return CONCEPTS.filter((c) => (mastery[c.id] ?? 0) >= 0.7)
    .sort((a, b) => (mastery[b.id] ?? 0) - (mastery[a.id] ?? 0))
    .slice(0, limit);
}

export const labelOf = (id: string) => CONCEPT_BY_ID[id]?.label ?? id;
