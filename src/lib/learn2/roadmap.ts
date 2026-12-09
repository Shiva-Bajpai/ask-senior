import { MODULES } from "@/lib/learn/dsa";
import type { Goal, L2State, Minutes } from "./store";

// Sen's roadmap: the bootcamp's modules re-ordered, compressed or extended around what the learner already knows.

export type StageDef = {
  id: string;
  title: string;
  blurb: string;
  concepts: string[];
  lessons: number;
  module?: number; // bootcamp module this stage maps to
  optional?: boolean;
};

const lessonCount = (n: number) => {
  const m = MODULES.find((x) => x.n === n)!;
  return m.lessons.length || m.upcoming?.count || 0;
};

export const STAGES: StageDef[] = [
  { id: "complexity", title: "Think in complexity", blurb: "Judge code before you run it.", concepts: ["big-o", "cost-reading", "space-time"], lessons: lessonCount(1), module: 1 },
  { id: "arrays", title: "Arrays & the first two patterns", blurb: "Two pointers and sliding window show up in nearly every coding round.", concepts: ["arrays", "two-pointers", "sliding-window", "prefix-sums"], lessons: lessonCount(2), module: 2 },
  { id: "hashing", title: "Hashing & sets", blurb: "Trade a little memory for constant-time lookups.", concepts: ["hash-maps", "frequency", "grouping"], lessons: lessonCount(3), module: 3 },
  { id: "linear", title: "Stacks, queues & recursion", blurb: "Thinking in layers, and in calls that call themselves.", concepts: ["stacks", "queues", "recursion", "monotonic"], lessons: lessonCount(4), module: 4 },
  { id: "trees", title: "Trees & graphs", blurb: "Hierarchies, networks and how to walk them.", concepts: ["binary-trees", "bfs-dfs", "bst", "graphs"], lessons: lessonCount(5), module: 5 },
  { id: "dp", title: "Dynamic programming", blurb: "Break big problems into remembered small ones.", concepts: ["memoisation", "dp-1d", "knapsack"], lessons: lessonCount(6), module: 6 },
  { id: "x-contest", title: "Contest tactics", blurb: "Reading problems fast, picking the right pattern, managing a 2-hour clock.", concepts: ["binary-search"], lessons: 5, optional: true },
  { id: "x-mock", title: "Timed mock rounds", blurb: "Full interview-style rounds with Sen as the interviewer, then a debrief.", concepts: [], lessons: 4, optional: true },
];

export const EXTRA_BY_GOAL: Record<Goal, string[]> = {
  placements: ["x-mock"],
  contests: ["x-contest"],
  exams: [],
  projects: [],
  curious: [],
};

const MIN_PER_LESSON = 15;
const PRACTICE_FACTOR = 1.8; // reading + checks + a problem

export type PlannedStage = StageDef & {
  status: "done" | "skipped" | "active" | "upcoming";
  fastTrack: boolean;
  mastery: number;
  days: number;
  startDay: number;
  endDay: number;
  opensWeek?: number; // the college releases module n in week n
  why: string;
};

export type Plan = {
  stages: PlannedStage[];
  totalDays: number;
  readyWeek: number;
  savedDays: number;
  activeId: string | null;
};

export function buildPlan(state: Pick<L2State, "mastery" | "plan" | "profile">, minutesOverride?: Minutes): Plan {
  const minutes = minutesOverride ?? state.profile?.minutes ?? 40;
  const goal = state.profile?.goal ?? "placements";
  const extras = new Set([...EXTRA_BY_GOAL[goal], ...state.plan.extra]);
  const defs = STAGES.filter((s) => !s.optional || extras.has(s.id));

  let day = 1;
  let saved = 0;
  let activeId: string | null = null;
  const stages: PlannedStage[] = defs.map((s) => {
    const avg = s.concepts.length ? s.concepts.reduce((t, c) => t + (state.mastery[c] ?? 0), 0) / s.concepts.length : 0;
    const base = Math.max(1, Math.ceil((s.lessons * MIN_PER_LESSON * PRACTICE_FACTOR) / minutes));
    const skipped = state.plan.skip.includes(s.id);
    const done = avg >= 0.75;
    const fast = !done && !skipped && avg >= 0.45;
    const days = skipped || done ? 0 : fast ? Math.max(1, Math.round(base * 0.4)) : base;
    if (skipped || done || fast) saved += base - days;
    const status: PlannedStage["status"] = skipped ? "skipped" : done ? "done" : "upcoming";
    const startDay = day;
    day += days;
    const why = skipped
      ? "You asked to skip this. I'll still sneak its ideas into later practice."
      : done
        ? "You already know this well, so I've taken it off your plate."
        : fast
          ? `You're already around ${Math.round(avg * 100)}% here, so I've compressed it into a quick check and a few gap-fillers.`
          : s.id === "x-mock"
            ? "You're aiming for placements, so the last stretch is timed rounds with feedback."
            : s.id === "x-contest"
              ? "You want to compete, so I've added speed and pattern-spotting on top."
              : avg > 0.05
                ? `You've touched this (about ${Math.round(avg * 100)}%), so we'll build on it, not restart.`
                : "New ground. We'll start from the first idea and go at your pace.";
    return { ...s, status, fastTrack: fast, mastery: avg, days, startDay, endDay: Math.max(startDay, day - 1), opensWeek: s.module, why };
  });

  const active = stages.find((s) => s.status === "upcoming");
  if (active) {
    active.status = "active";
    activeId = active.id;
  }
  const totalDays = Math.max(0, day - 1);
  const lastOpen = Math.max(...stages.filter((s) => s.status !== "skipped" && s.module).map((s) => s.module ?? 0), 1);
  return { stages, totalDays, readyWeek: Math.max(Math.ceil(totalDays / 7), lastOpen), savedDays: saved, activeId };
}

/** Plain-language summary line Sen opens the roadmap with. */
export function planSummary(plan: Plan, horizon: number) {
  const weeks = Math.max(1, Math.ceil(plan.totalDays / 7));
  const slack = horizon - plan.readyWeek;
  const fit = slack >= 3 ? `That's ${slack} weeks ahead of your target, so there's room for revision.` : slack >= 0 ? "That fits your target, with little spare time." : `That's ${-slack} weeks past your target. I'd raise the daily time or trim a stage.`;
  return `${plan.totalDays} study days across about ${weeks} weeks. ${fit}`;
}

/** The next lesson Sen would put in front of the learner. */
export function nextLesson(done: string[], mastery: Record<string, number>, order: string[]) {
  const open = order.filter((slug) => !done.includes(slug));
  // skip lessons whose main concept the learner already holds strongly
  return open.find((slug) => {
    const main = LESSON_MAIN[slug];
    return !main || (mastery[main] ?? 0) < 0.75;
  }) ?? open[0] ?? null;
}

const LESSON_MAIN: Record<string, string> = {
  "growth-not-speed": "big-o",
  "reading-code-for-cost": "cost-reading",
  "space-and-trade-offs": "space-time",
  "arrays-in-memory": "arrays",
  "two-pointers": "two-pointers",
  "sliding-window": "sliding-window",
};
