"use client";

import { useSyncExternalStore } from "react";

export type HomeState = "new" | "active" | "away" | "done";

const KEY = "as-home-state";
const listeners = new Set<() => void>();

function read(): HomeState {
  try {
    const v = localStorage.getItem(KEY);
    return v === "new" || v === "away" || v === "done" ? v : "active";
  } catch {
    return "active";
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Non-hook read for stores that live outside React. */
export const readHomeState = (): HomeState => (typeof window === "undefined" ? "active" : read());
export const subscribeHomeState = subscribe;

/** True when the platform view is set to "New": every screen should start from zero. */
export function useIsNew() {
  return useSyncExternalStore(subscribe, () => read() === "new", () => false);
}

export function useHomeState() {
  const state = useSyncExternalStore(subscribe, read, () => "active" as HomeState);
  const setState = (next: HomeState) => {
    try {
      localStorage.setItem(KEY, next);
    } catch {}
    listeners.forEach((l) => l());
  };
  return { state, setState };
}
