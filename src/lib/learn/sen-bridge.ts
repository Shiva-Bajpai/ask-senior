"use client";

import { useSyncExternalStore } from "react";

// A tiny bridge so the global Sen panel knows which lesson is open, and so Sen's
// replies can drive the lesson itself (open the quiz, start a duel, save a note…).

export type SenLessonContext = {
  slug: string;
  title: string;
  moduleTitle: string;
  topic: string;
  hasPractice: boolean;
  nextTitle: string | null;
};

export type LessonAction =
  | { kind: "quiz" }
  | { kind: "video" }
  | { kind: "practice" }
  | { kind: "duel" }
  | { kind: "note"; text: string }
  | { kind: "next" };

let ctx: SenLessonContext | null = null;
const ctxListeners = new Set<() => void>();
const actionListeners = new Set<(a: LessonAction) => void>();

export function setSenContext(next: SenLessonContext | null) {
  ctx = next;
  ctxListeners.forEach((l) => l());
}

export function useSenContext() {
  return useSyncExternalStore(
    (cb) => {
      ctxListeners.add(cb);
      return () => ctxListeners.delete(cb);
    },
    () => ctx,
    () => null,
  );
}

export function dispatchLessonAction(a: LessonAction) {
  actionListeners.forEach((l) => l(a));
}

export function onLessonAction(fn: (a: LessonAction) => void) {
  actionListeners.add(fn);
  return () => {
    actionListeners.delete(fn);
  };
}

export type SenAction = { label: string; prompt?: string; do?: LessonAction };

export type LessonReply = { text: string; actions: SenAction[]; auto?: LessonAction };

// Canned, lesson-aware replies. The shape (text + next-step actions) is what a real model
// would return as structured output.
export function lessonReply(question: string, c: SenLessonContext): LessonReply {
  const q = question.toLowerCase();
  const more: SenAction[] = [
    { label: "Quiz me on this", do: { kind: "quiz" } },
    { label: "Explain it another way", prompt: "Explain it another way" },
  ];
  const tp = c.slug === "two-pointers";
  if (q.includes("another way") || q.includes("analogy")) {
    if (!tp) {
      return {
        text: `Think of ${c.topic} as a way of not repeating yourself. Every time you catch yourself redoing work you already did, ask: what did I learn last step that I can carry forward?\n\nThat habit is the idea behind "${c.title}".`,
        actions: [{ label: "Try a quick check", do: { kind: "quiz" } }, { label: "Show me a worked example", prompt: "Show me a worked example" }],
      };
    }
    return {
      text: `Picture ${c.topic} like a queue at a canteen. You don't check everyone, you look at the two ends and decide who to skip.\n\nOne decision per step, and every decision throws something away for good. That's the whole idea of "${c.title}".`,
      actions: [{ label: "Try a quick check", do: { kind: "quiz" } }, { label: "Show me a worked example", prompt: "Show me a worked example" }],
    };
  }
  if (q.includes("worked example") || q.includes("example")) {
    if (!tp) {
      return {
        text: `Say n = 8. A slow approach does about 64 steps; a better one does about 8. Scale n to a million and that's the gap between a millisecond and about a quarter of an hour.\n\nTry the interactive above, then I'll quiz you.`,
        actions: [{ label: "Quiz me", do: { kind: "quiz" } }, { label: "Save a note", do: { kind: "note", text: `${c.title}: slow vs better approach, 64 vs 8 steps at n = 8.` } }],
      };
    }
    return {
      text: `Take [2, 5, 7, 9] and target 12.\n\n• 2 + 9 = 11, too small → move the left pointer\n• 5 + 9 = 14, too big → move the right pointer\n• 5 + 7 = 12 ✓\n\nThree steps instead of six pairs. Want to step through it yourself?`,
      actions: [
        { label: "Let me try one", do: c.hasPractice ? { kind: "practice" } : { kind: "quiz" } },
        { label: "Save this to my notes", do: { kind: "note", text: "Worked example: [2,5,7,9], target 12 → 2+9 small (L→), 5+9 big (←R), 5+7=12 ✓" } },
      ],
    };
  }
  if (q.includes("quiz") || q.includes("test me")) {
    return {
      text: "Good idea. Three questions, no timer. If you miss one I'll explain it and we'll try a fresh one.\n\nI've jumped to the quiz for you.",
      actions: [{ label: "Challenge a friend instead", do: { kind: "duel" } }],
      auto: { kind: "quiz" },
    };
  }
  if (q.includes("summar") || q.includes("cheat") || q.includes("notes")) {
    return {
      text: `Here's ${c.title} in four lines:\n\n1. Count steps as the input grows, not seconds\n2. Drop constants and small terms\n3. One loop ≈ O(n), nested loop ≈ O(n²), halving ≈ O(log n)\n4. Say the complexity out loud before you code\n\nI can drop that into your notes.`,
      actions: [
        { label: "Save to my notes", do: { kind: "note", text: `${c.title}: count steps not seconds · drop constants · 1 loop O(n), nested O(n²), halving O(log n) · say the complexity before you code.` } },
        ...more.slice(0, 1),
      ],
    };
  }
  if (q.includes("hint") || q.includes("stuck")) {
    return {
      text: "Here's a nudge, not the answer.\n\nAsk yourself: after this step, what can I be certain I never need to look at again? The answer to that is usually the move.\n\nTell me what you think and I'll check your reasoning.",
      actions: more,
    };
  }
  if (q.includes("video") || q.includes("watch")) {
    return {
      text: "There's a short video in this lesson. Watch the part I flagged under it, you can skip the rest.\n\nI've scrolled you to it.",
      actions: [{ label: "Quiz me after", do: { kind: "quiz" } }],
      auto: { kind: "video" },
    };
  }
  if (q.includes("practice") || q.includes("problem") || q.includes("harder")) {
    return {
      text: c.hasPractice
        ? "This lesson has a practice problem picked for it. It takes about 15 minutes, and I'll hint without spoiling if you get stuck."
        : "No practice set for this one yet, but the quiz is the best next check. Want it?",
      actions: c.hasPractice
        ? [{ label: "Open the practice problem", do: { kind: "practice" } }, { label: "Give me a hint first", prompt: "Give me a hint" }]
        : [{ label: "Open the quiz", do: { kind: "quiz" } }],
    };
  }
  if (q.includes("next") || q.includes("what now")) {
    return {
      text: c.nextTitle
        ? `After this comes “${c.nextTitle}”. Finish the quiz first, it takes about 3 minutes and keeps the idea warm.`
        : "That's the last released lesson. Finish the quiz and I'll show you where this leads.",
      actions: [{ label: "Open the quiz", do: { kind: "quiz" } }, ...(c.nextTitle ? [{ label: "Go to next lesson", do: { kind: "next" } as LessonAction }] : [])],
    };
  }
  return {
    text: `Good question about ${c.topic}. Before I answer: what's your current guess, and what made you think of it?\n\nShare it and I'll tell you what you got right. Or pick a nudge below.`,
    actions: [{ label: "Give me a hint", prompt: "Give me a hint" }, ...more],
  };
}
