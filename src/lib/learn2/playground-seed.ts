import type { LangId } from "@/components/playground/templates";

// A hand-off from the lesson to the Playground: the code you were reading, ready to run, and a way back.

const KEY = "as-playground-seed";

export type PlaygroundSeed = { lang: LangId; code: string; title: string; from: string };

export function normalizeLang(raw: string): LangId {
  const t = raw.toLowerCase();
  if (t === "py" || t.startsWith("python")) return "python";
  if (t === "js" || t === "node" || t.startsWith("javascript")) return "javascript";
  if (t.startsWith("java")) return "java";
  return "cpp";
}

export function sendToPlayground(seed: { lang: string; code: string; title: string; from: string }) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ ...seed, lang: normalizeLang(seed.lang) }));
  } catch {
    /* private mode: the playground just opens empty */
  }
}

/** Read once, then forget, so a refresh doesn't overwrite what you've since typed. */
export function takeSeed(): PlaygroundSeed | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    sessionStorage.removeItem(KEY);
    return JSON.parse(raw) as PlaygroundSeed;
  } catch {
    return null;
  }
}
