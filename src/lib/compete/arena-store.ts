"use client";

import { useSearchParams } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { arenaStart, type ArenaEvent, type City } from "./arena-data";
import { useSeconds } from "./contests-store";

// What the learner has done in ICPC Arena: where they are, which events they applied to, and whether the organisers
// approved them. Approval happens in the admin panel; until that is connected the status stays "pending" here.

export type AppStatus = "pending" | "approved" | "declined";
export type Application = { status: AppStatus; program: string; year: string; rollNo: string; at: number };
type State = { city: City | null; applications: Record<string, Application>; hostRequests: number };

const KEY = "as-arena-v1";
const EMPTY: State = { city: null, applications: {}, hostRequests: 0 };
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

export const arenaStore = {
  setCity(city: City | null) {
    write({ ...read(), city });
  },
  apply(id: string, form: Omit<Application, "status" | "at">) {
    const s = read();
    write({ ...s, applications: { ...s.applications, [id]: { ...form, status: "pending", at: Date.now() } } });
  },
  withdraw(id: string) {
    const s = read();
    write({ ...s, applications: Object.fromEntries(Object.entries(s.applications).filter(([k]) => k !== id)) });
  },
  requestHost() {
    const s = read();
    write({ ...s, hostRequests: s.hostRequests + 1 });
  },
};

export const useArenaState = () => useSyncExternalStore(subscribe, read, () => EMPTY);

const SERVER_NOON = new Date(2026, 10, 29, 12, 0);

/**
 * The time and the learner's status for one event. Preview a state with the URL: ?as=none|pending|approved|declined
 * for the application, and ?stage=checkin|contest|results for the day of the event.
 */
export function useArenaEvent(e: ArenaEvent) {
  const sec = useSeconds();
  const params = useSearchParams();
  const { applications } = useArenaState();
  const [opened] = useState(() => Math.floor(Date.now() / 1000));
  const as = params.get("as");
  const stage = params.get("stage");

  const real = sec ? new Date(sec * 1000) : SERVER_NOON;
  const start = arenaStart(e, real).getTime();
  const offset = stage === "checkin" ? -15 : stage === "contest" ? 20 : stage === "results" ? e.durationMin + 30 : null;
  const now = offset === null || !sec ? real : new Date(start + offset * 60_000 + (sec - opened) * 1000);

  const mine = applications[e.id];
  const status: AppStatus | "none" = as === "none" || as === "pending" || as === "approved" || as === "declined" ? as : (mine?.status ?? "none");
  return { now, today: real, status, application: mine, preview: { as, stage } };
}

/** Today's date from the live clock, with a fixed noon on the server so nothing flickers. */
export function useToday() {
  const sec = useSeconds();
  return sec ? new Date(sec * 1000) : SERVER_NOON;
}
