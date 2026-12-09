"use client";

import { useSyncExternalStore } from "react";
import type { PinArtKind } from "@/components/pin-art";

export type Pin = { label: string; href: string; art?: PinArtKind };

export const MAX_PINS = 3;

const KEY = "as-pins";
const DEFAULT_PINS: Pin[] = [
  { label: "Placement Bootcamp '27", href: "/learn/bootcamps", art: "bootcamp" },
  { label: "Graphs & Trees sheet", href: "/practice/sheets", art: "graph" },
  { label: "Night Owls study room", href: "/community/rooms", art: "night" },
];

const EMPTY: Pin[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: Pin[] = DEFAULT_PINS;
let memoryOnly = false;

function read(): Pin[] {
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
    cached = raw ? (JSON.parse(raw) as Pin[]) : DEFAULT_PINS;
  } catch {
    cached = DEFAULT_PINS;
  }
  return cached;
}

function write(next: Pin[]) {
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

/** True until the learner pins or unpins something themselves: the three starter pins are just a seed. */
function isSeeded() {
  read();
  return cachedRaw === null || cachedRaw === undefined;
}

/** `hideSeeded`: a brand-new learner has pinned nothing, so don't show the starter pins. */
export function usePins(hideSeeded = false) {
  const stored = useSyncExternalStore(subscribe, read, () => DEFAULT_PINS);
  const seeded = useSyncExternalStore(subscribe, isSeeded, () => true);
  const pins = hideSeeded && seeded ? EMPTY : stored;
  const current = () => (hideSeeded && isSeeded() ? EMPTY : read());
  return {
    pins,
    pin: (p: Pin) => {
      const now = current();
      if (now.length >= MAX_PINS || now.some((x) => x.href === p.href)) return;
      write([...now, p]);
    },
    unpin: (href: string) => write(current().filter((x) => x.href !== href)),
  };
}
