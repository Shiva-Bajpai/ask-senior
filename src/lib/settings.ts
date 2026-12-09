"use client";

import { useSyncExternalStore } from "react";

export type Settings = {
  account: { name: string; handle: string; bio: string; email: string };
  learning: { reminderTime: string; weeklyTarget: number; language: "python" | "javascript" | "java" | "cpp"; autoplayNext: boolean };
  sen: { tone: "gentle" | "direct"; hintsFirst: boolean; nudges: boolean; readAloud: boolean };
  notify: { streak: boolean; contests: boolean; rooms: boolean; friends: boolean; news: boolean; email: boolean; push: boolean; quiet: boolean };
  privacy: { visibility: "college" | "friends" | "private"; leaderboard: boolean; studying: boolean; activity: boolean };
};

export const DEFAULTS: Settings = {
  account: { name: "Shiva Bajpai", handle: "shivabajpai", bio: "", email: "" },
  learning: { reminderTime: "20:00", weeklyTarget: 5, language: "python", autoplayNext: true },
  sen: { tone: "gentle", hintsFirst: true, nudges: true, readAloud: false },
  notify: { streak: true, contests: true, rooms: true, friends: false, news: false, email: true, push: true, quiet: true },
  privacy: { visibility: "college", leaderboard: true, studying: true, activity: true },
};

const KEY = "as-settings";
const listeners = new Set<() => void>();
let cacheRaw: string | null | undefined;
let cacheVal: Settings = DEFAULTS;

function merge(saved: Partial<Settings>): Settings {
  return {
    account: { ...DEFAULTS.account, ...saved.account },
    learning: { ...DEFAULTS.learning, ...saved.learning },
    sen: { ...DEFAULTS.sen, ...saved.sen },
    notify: { ...DEFAULTS.notify, ...saved.notify },
    privacy: { ...DEFAULTS.privacy, ...saved.privacy },
  };
}

function read(): Settings {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cacheRaw) return cacheVal;
  cacheRaw = raw;
  try {
    cacheVal = raw ? merge(JSON.parse(raw)) : DEFAULTS;
  } catch {
    cacheVal = DEFAULTS;
  }
  return cacheVal;
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function write(next: Settings) {
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  cacheRaw = undefined;
  listeners.forEach((l) => l());
}

export const settings = {
  /** Change one group, e.g. settings.set("notify", { streak: false }). */
  set<K extends keyof Settings>(group: K, patch: Partial<Settings[K]>) {
    const cur = read();
    write({ ...cur, [group]: { ...cur[group], ...patch } });
  },
  reset() {
    write(DEFAULTS);
  },
  snapshot: read,
};

export function useSettings() {
  return useSyncExternalStore(subscribe, read, () => DEFAULTS);
}
