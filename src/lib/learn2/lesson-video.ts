"use client";

import { useSyncExternalStore } from "react";

// A video someone attached to a lesson that didn't ship with one. Kept in this browser for now.

const KEY = "as-lesson-videos";
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined;
let cached: Record<string, string> = {};

function read(): Record<string, string> {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
  } catch {}
  if (raw === cachedRaw) return cached;
  cachedRaw = raw;
  try {
    cached = raw ? (JSON.parse(raw) as Record<string, string>) : {};
  } catch {
    cached = {};
  }
  return cached;
}

/** The 11-character YouTube id from any of the usual link shapes, or null if it isn't one. */
export function youtubeId(input: string): string | null {
  const t = input.trim();
  if (/^[\w-]{11}$/.test(t)) return t;
  try {
    const u = new URL(t.startsWith("http") ? t : `https://${t}`);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    let id: string | null = null;
    if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
    else if (host === "youtube.com" || host === "youtube-nocookie.com" || host === "music.youtube.com") {
      id = u.searchParams.get("v") ?? (/^\/(embed|shorts|live|v)\/([\w-]{11})/.exec(u.pathname)?.[2] ?? null);
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

export function setLessonVideo(slug: string, id: string | null) {
  const next = { ...read() };
  if (id) next[slug] = id;
  else delete next[slug];
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

export function useLessonVideo(slug: string): string | null {
  return useSyncExternalStore(
    (cb) => (listeners.add(cb), () => void listeners.delete(cb)),
    () => read()[slug] ?? null,
    () => null,
  );
}
