import type { Lesson } from "@/lib/learn/dsa";

// Active recall: Sen asks, you answer from memory, then Sen shows what you covered and what slipped.
// Grading is a transparent key-idea match against the lesson's own words (no network, no black box).

export type RecallPrompt = {
  q: string;
  /** The answer Sen would give. Shown after you answer, never before. */
  model: string;
  /** Ideas a good answer touches. */
  keys: string[];
  /** A nudge that doesn't give the answer away. */
  hint: string;
  kind: "explain" | "teach" | "predict";
};

const STOP = new Set(
  "about above after again also always another because been before being between both cannot could does doing done each even every from have here into just like make many more most much must need never once only other over same should since some still such than that their them then there these they this those through very want were what when where which while will with without would your you're it's don't".split(" "),
);

const strip = (t: string) => t.replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, " ").trim();

export function keyTerms(text: string, max = 7): string[] {
  const words = strip(text)
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP.has(w));
  const count = new Map<string, number>();
  words.forEach((w) => count.set(w, (count.get(w) ?? 0) + 1));
  return [...count.entries()]
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, max)
    .map(([w]) => w);
}

const stem = (w: string) => w.replace(/(ing|ed|es|s|ly)$/, "").slice(0, 6);

export function grade(answer: string, keys: string[]) {
  const words = strip(answer)
    .toLowerCase()
    .replace(/[^a-z0-9\s'-]/g, " ")
    .split(/\s+/)
    .map(stem)
    .filter(Boolean);
  const set = new Set(words);
  const hit = keys.filter((k) => set.has(stem(k)));
  const miss = keys.filter((k) => !set.has(stem(k)));
  const raw = keys.length ? hit.length / keys.length : 0;
  // Writing something real matters too: a one-word answer can't score full marks.
  const effort = Math.min(1, words.length / 14);
  const score = Math.round(Math.min(1, raw * 0.85 + effort * 0.15) * 100) / 100;
  return { hit, miss, score, words: words.length };
}

export function verdict(score: number) {
  if (score >= 0.75) return { tone: "strong" as const, title: "You really have this", delta: 0.1 };
  if (score >= 0.45) return { tone: "mid" as const, title: "Most of it is there", delta: 0.05 };
  if (score >= 0.2) return { tone: "low" as const, title: "Fuzzy, and that's fine", delta: 0.015 };
  return { tone: "none" as const, title: "Nothing stuck yet, so now we know", delta: -0.01 };
}

export function recallPrompts(lesson: Lesson): RecallPrompt[] {
  const out: RecallPrompt[] = [];

  // 1. The whole idea, in your own words.
  out.push({
    kind: "explain",
    q: `Without scrolling up: what is ${lesson.title}, and when would you reach for it?`,
    model: lesson.summary,
    keys: keyTerms(`${lesson.title} ${lesson.summary}`, 6),
    hint: `Start with the problem it solves, then say what it does about it.`,
  });

  // 2. Each callout is a hand-written "remember this".
  lesson.blocks.forEach((b) => {
    if (b.t === "callout" && b.tone !== "tip") {
      out.push({
        kind: "explain",
        q: `Explain "${b.title}" the way you'd tell a friend.`,
        model: b.text,
        keys: keyTerms(b.text, 6),
        hint: `Think about the example or the trap behind that idea.`,
      });
    }
  });

  // 3. Predictions you already made: now say WHY.
  lesson.blocks.forEach((b) => {
    if (b.t === "predict") {
      out.push({
        kind: "predict",
        q: `${b.q} Answer, and tell me why.`,
        model: `${b.options[b.answer]}. ${b.why}`,
        keys: keyTerms(`${b.options[b.answer]} ${b.why}`, 6),
        hint: `The reason matters more than the pick.`,
      });
    }
  });

  // 4. Teach-back: the hardest and the best one.
  out.push({
    kind: "teach",
    q: `Teach it to me. Pretend I'm a friend who skipped this lesson and I've got two minutes: ${lesson.title}.`,
    model: lesson.summary,
    keys: keyTerms(`${lesson.title} ${lesson.summary}`, 6),
    hint: `Use one concrete example. Examples make explanations stick.`,
  });

  return out.filter((p) => p.keys.length >= 2);
}
