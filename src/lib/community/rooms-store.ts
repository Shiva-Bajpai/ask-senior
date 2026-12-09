"use client";

import { useSyncExternalStore } from "react";
import { ROOMS, type Room } from "@/components/community/data";
import { useIsNew } from "@/lib/home-state";

// Rooms the learner made, edits to rooms (admins, invites, settings) and which rooms they joined.
// It lives in localStorage so a created room survives a refresh and opens on its own page.

type State = {
  created: Room[];
  /** Per-room changes layered on top of the built-in rooms. */
  overrides: Record<string, Partial<Room>>;
  /** null until the learner joins or leaves something, so the default can depend on the platform view. */
  joined: string[] | null;
};

const KEY = "as-rooms-v1";
const EMPTY: State = { created: [], overrides: {}, joined: null };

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

const newCode = () => Array.from({ length: 6 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(Math.random() * 32)]).join("");

export const roomsStore = {
  create(room: Omit<Room, "id" | "inviteCode">): Room {
    const made: Room = { ...room, id: `r-${Date.now().toString(36)}`, inviteCode: newCode() };
    const s = read();
    write({ ...s, created: [made, ...s.created], joined: [...(s.joined ?? []), made.id] });
    return made;
  },
  update(id: string, patch: Partial<Room>) {
    const s = read();
    if (s.created.some((r) => r.id === id)) return write({ ...s, created: s.created.map((r) => (r.id === id ? { ...r, ...patch } : r)) });
    write({ ...s, overrides: { ...s.overrides, [id]: { ...s.overrides[id], ...patch } } });
  },
  remove(id: string) {
    const s = read();
    write({ ...s, created: s.created.filter((r) => r.id !== id), joined: s.joined?.filter((x) => x !== id) ?? null });
  },
  newInviteCode(id: string) {
    const code = newCode();
    roomsStore.update(id, { inviteCode: code });
    return code;
  },
  setJoined(list: string[]) {
    write({ ...read(), joined: list });
  },
};

const merge = (r: Room, o?: Partial<Room>): Room => (o ? { ...r, ...o, settings: { ...r.settings, ...o.settings } } : r);

/** Every room the learner can see: their own first, then the built-in ones with any edits applied. */
export function useRooms(): Room[] {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  return [...s.created, ...ROOMS.map((r) => merge(r, s.overrides[r.id]))];
}

/** One room by id, or undefined if it does not exist on this device. `ready` is false before the browser read finishes. */
export function useRoom(id: string): { room: Room | undefined; ready: boolean } {
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  const ready = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const own = s.created.find((r) => r.id === id);
  const base = ROOMS.find((r) => r.id === id);
  return { room: own ?? (base ? merge(base, s.overrides[id]) : undefined), ready };
}

export function useJoined() {
  const isNew = useIsNew();
  const s = useSyncExternalStore(subscribe, read, () => EMPTY);
  return s.joined ?? (isNew ? [] : ["night-owls"]);
}

/** Find a room by invite link or by its code (links carry both). Only rooms known to this device can be found. */
export function findByInvite(input: string, rooms: Room[]): { id: string; code: string } | null {
  const text = input.trim();
  if (!text) return null;
  const m = text.match(/rooms\/([\w-]+)\?(?:.*&)?invite=([\w]+)/i);
  if (m) return rooms.some((r) => r.id === m[1]) ? { id: m[1], code: m[2] } : null;
  const code = text.toUpperCase();
  const hit = rooms.find((r) => r.inviteCode === code);
  return hit ? { id: hit.id, code } : null;
}
