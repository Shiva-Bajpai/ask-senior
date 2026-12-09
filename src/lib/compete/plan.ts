import type { Contest, Result } from "./contests-data";

/**
 * Sen's suggested split of the round, in minutes per problem. Harder problems (fewer people solve them) get more time,
 * and about a tenth of the round is held back as a buffer for reading and checking.
 */
export function suggestedSplit(c: Contest): number[] {
  const weights = c.problems.map((p) => 20 + (100 - p.solvedPct));
  const budget = c.durationMin * 0.9;
  const total = weights.reduce((a, b) => a + b, 0);
  return weights.map((w) => Math.max(5, Math.round(((w / total) * budget) / 5) * 5));
}

export type Nudge = { text: string; park?: string; tone: "calm" | "warn" };

export type Progress = {
  elapsedMin: number;
  durationMin: number;
  current: string | null;
  spentMin: Record<string, number>;
  solved: string[];
  parked: string[];
  split: Record<string, number>;
  labels: string[];
};

/** What Sen says right now. Pace and timing only: it never gives away an answer during a rated round. */
export function nudgeFor(p: Progress): Nudge {
  const left = p.durationMin - p.elapsedMin;
  const open = p.labels.filter((l) => !p.solved.includes(l));
  if (open.length === 0) return { text: "Everything is solved. Use the time you have left to re-read the hardest one for edge cases.", tone: "calm" };
  if (left <= 10 && left > 0) return { text: `${Math.ceil(left)} minutes left. Submit what passes now. A partial score beats a perfect plan that does not finish.`, tone: "warn" };
  const next = open.find((l) => l !== p.current && !p.parked.includes(l)) ?? open.find((l) => l !== p.current);
  if (!p.current) return { text: `Start with ${p.labels[0]}. It is the quickest points, and the plan gives it ${p.split[p.labels[0]] ?? 10} minutes.`, tone: "calm" };
  const planned = p.split[p.current] ?? 15;
  const spent = p.spentMin[p.current] ?? 0;
  if (spent >= planned) {
    return { text: `You are ${Math.max(1, Math.round(spent - planned))} min past plan on ${p.current}. Park it and try ${next ?? "the next one"}. You can come back.`, park: p.current, tone: "warn" };
  }
  if (spent >= planned * 0.75) return { text: `${p.current} is nearly at its budget. Decide in the next ${Math.max(1, Math.round(planned - spent))} minutes: finish it or park it.`, tone: "warn" };
  return { text: `On pace on ${p.current}. ${Math.max(1, Math.round(planned - spent))} minutes of its budget left. Keep going.`, tone: "calm" };
}

/** A sample result for a round the learner has no real result for, used in previews. */
export const SAMPLE_RESULT: Result = { rank: 418, of: 2418, solved: 3, penaltyMin: 61, delta: 29 };

/** Minutes spent per problem in a finished round: a believable shape that depends on the problem, not on chance. */
export const sampleSpent = (i: number) => Math.round(4 + i * 7 + (i % 2) * 4);
