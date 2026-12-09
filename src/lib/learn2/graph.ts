// The "brain": every concept a learner can light up, and how the concepts connect.
// Positions are computed once, deterministically, so server and client render identically.

export type DomainId = "foundations" | "arrays" | "hashing" | "linear" | "trees" | "dp";

export type Concept = {
  id: string;
  label: string;
  domain: DomainId;
  depth: number; // distance from the learner (the sun). Drives the orbit.
  needs: string[]; // prerequisites, drawn as connections
  lesson?: string; // slug of an authored lesson that teaches it
  blurb: string; // one line Sen uses when it explains why a concept matters
};

export const DOMAINS: Record<DomainId, { label: string; angle: number }> = {
  foundations: { label: "Foundations", angle: -90 },
  arrays: { label: "Arrays & patterns", angle: -28 },
  hashing: { label: "Hashing", angle: 38 },
  linear: { label: "Stacks, queues, recursion", angle: 104 },
  trees: { label: "Trees & graphs", angle: 168 },
  dp: { label: "Dynamic programming", angle: 232 },
};

export const CONCEPTS: Concept[] = [
  { id: "coding-basics", label: "Loops & functions", domain: "foundations", depth: 0, needs: [], blurb: "The vocabulary everything else is written in." },
  { id: "big-o", label: "Big-O", domain: "foundations", depth: 1, needs: ["coding-basics"], lesson: "growth-not-speed", blurb: "How the cost of code grows with its input." },
  { id: "cost-reading", label: "Reading cost", domain: "foundations", depth: 1, needs: ["big-o"], lesson: "reading-code-for-cost", blurb: "Spotting O(n) and O(n²) just by looking at loops." },
  { id: "space-time", label: "Space vs time", domain: "foundations", depth: 1, needs: ["big-o"], lesson: "space-and-trade-offs", blurb: "Spending memory to save time, and knowing when." },

  { id: "arrays", label: "Arrays", domain: "arrays", depth: 2, needs: ["coding-basics", "cost-reading"], lesson: "arrays-in-memory", blurb: "Memory in a row, and why index access is instant." },
  { id: "two-pointers", label: "Two pointers", domain: "arrays", depth: 3, needs: ["arrays"], lesson: "two-pointers", blurb: "Turn a pair search from O(n²) into one sweep." },
  { id: "sliding-window", label: "Sliding window", domain: "arrays", depth: 3, needs: ["arrays"], lesson: "sliding-window", blurb: "Reuse the work of the previous window." },
  { id: "prefix-sums", label: "Prefix sums", domain: "arrays", depth: 3, needs: ["arrays"], blurb: "Answer any range-sum question in O(1)." },
  { id: "binary-search", label: "Binary search", domain: "arrays", depth: 4, needs: ["two-pointers"], blurb: "Halve the search space every step." },

  { id: "hash-maps", label: "Hash maps", domain: "hashing", depth: 3, needs: ["space-time", "arrays"], blurb: "Constant-time lookups, paid for in memory." },
  { id: "frequency", label: "Frequency counting", domain: "hashing", depth: 4, needs: ["hash-maps"], blurb: "Count first, decide second." },
  { id: "grouping", label: "Anagrams & grouping", domain: "hashing", depth: 4, needs: ["hash-maps"], blurb: "Pick a canonical key so equals collide." },

  { id: "stacks", label: "Stacks", domain: "linear", depth: 3, needs: ["arrays"], blurb: "Last in, first out, and the shape of nested problems." },
  { id: "queues", label: "Queues", domain: "linear", depth: 3, needs: ["arrays"], blurb: "First in, first out, the backbone of BFS." },
  { id: "recursion", label: "Recursion", domain: "linear", depth: 4, needs: ["stacks"], blurb: "A function that trusts a smaller copy of itself." },
  { id: "monotonic", label: "Monotonic stack", domain: "linear", depth: 5, needs: ["stacks", "two-pointers"], blurb: "Keep a stack sorted to find the next greater element." },

  { id: "binary-trees", label: "Binary trees", domain: "trees", depth: 4, needs: ["recursion"], blurb: "Hierarchies you walk with recursion." },
  { id: "bfs-dfs", label: "BFS & DFS", domain: "trees", depth: 5, needs: ["binary-trees", "queues"], blurb: "The two ways to visit everything." },
  { id: "bst", label: "Search trees", domain: "trees", depth: 5, needs: ["binary-trees", "binary-search"], blurb: "Sorted order, kept as a tree." },
  { id: "graphs", label: "Graphs", domain: "trees", depth: 5, needs: ["bfs-dfs", "hash-maps"], blurb: "Anything connected to anything." },

  { id: "memoisation", label: "Memoisation", domain: "dp", depth: 4, needs: ["recursion", "hash-maps"], blurb: "Remember answers so you never solve one twice." },
  { id: "dp-1d", label: "1D DP", domain: "dp", depth: 5, needs: ["memoisation"], blurb: "Build the answer from smaller answers, left to right." },
  { id: "knapsack", label: "Knapsack pattern", domain: "dp", depth: 5, needs: ["dp-1d"], blurb: "Take it or leave it, with a budget." },
];

export const CONCEPT_BY_ID = Object.fromEntries(CONCEPTS.map((c) => [c.id, c])) as Record<string, Concept>;

// Which concepts each authored lesson teaches (first is the main one) and which it touches lightly.
export const LESSON_CONCEPTS: Record<string, { main: string; also: string[] }> = {
  "growth-not-speed": { main: "big-o", also: ["coding-basics"] },
  "reading-code-for-cost": { main: "cost-reading", also: ["big-o"] },
  "space-and-trade-offs": { main: "space-time", also: ["big-o"] },
  "arrays-in-memory": { main: "arrays", also: ["cost-reading"] },
  "two-pointers": { main: "two-pointers", also: ["arrays", "cost-reading"] },
  "sliding-window": { main: "sliding-window", also: ["two-pointers", "arrays"] },
};

export const conceptForLesson = (slug: string) => LESSON_CONCEPTS[slug]?.main ?? null;

// --- layout -----------------------------------------------------------------

export const SX = 1.3; // horizontal stretch so the orbit fills a wide card
export const SY = 1;
const RADIUS = (depth: number) => 84 + depth * 44; // one ring per depth, close together
const ORDER: DomainId[] = ["foundations", "arrays", "hashing", "linear", "trees", "dp"];

export type Placed = Concept & { x: number; y: number };

/**
 * Balanced radial tree: one ring per depth, and the nodes on a ring are spaced evenly all the way round,
 * grouped by area so related ideas stay in the same direction. Alternate rings are turned half a step so
 * labels never line up on top of each other. A ring that holds a single area (the foundations) is kept
 * together at the top instead of being spread around.
 */
function layout(): Placed[] {
  const out: Record<string, { x: number; y: number }> = {};
  const depths = [...new Set(CONCEPTS.map((c) => c.depth))].sort((a, b) => a - b);
  for (const d of depths) {
    const ring = CONCEPTS.filter((c) => c.depth === d).sort((a, b) => ORDER.indexOf(a.domain) - ORDER.indexOf(b.domain));
    const n = ring.length;
    const single = new Set(ring.map((c) => c.domain)).size === 1;
    ring.forEach((c, i) => {
      const angle = n === 1 ? (d === 0 ? -90 : -20) : single ? -90 + (i - (n - 1) / 2) * 44 : -90 + (d % 2) * (180 / n) + (i * 360) / n;
      const a = (angle * Math.PI) / 180;
      const r = RADIUS(d);
      out[c.id] = { x: Math.round(Math.cos(a) * r * SX * 10) / 10, y: Math.round(Math.sin(a) * r * SY * 10) / 10 };
    });
  }
  return CONCEPTS.map((c) => ({ ...c, ...out[c.id] }));
}

export const PLACED = layout();
export const PLACED_BY_ID = Object.fromEntries(PLACED.map((p) => [p.id, p])) as Record<string, Placed>;

const PAD = 64;
const xs = PLACED.map((p) => p.x);
const ys = PLACED.map((p) => p.y);
export const VIEW = {
  x: Math.floor(Math.min(...xs) - PAD),
  y: Math.floor(Math.min(...ys) - PAD * 0.8),
  w: Math.ceil(Math.max(...xs) - Math.min(...xs) + PAD * 2),
  h: Math.ceil(Math.max(...ys) - Math.min(...ys) + PAD * 1.6),
};

export const EDGES = CONCEPTS.flatMap((c) => c.needs.map((n) => ({ from: n, to: c.id })));

// --- mastery vocabulary ------------------------------------------------------

export type Level = "unseen" | "spark" | "learning" | "strong";

export function levelOf(m: number | undefined): Level {
  if (!m || m < 0.05) return "unseen";
  if (m < 0.35) return "spark";
  if (m < 0.7) return "learning";
  return "strong";
}

export const LEVEL_LABEL: Record<Level, string> = {
  unseen: "Not met yet",
  spark: "Just introduced",
  learning: "Getting there",
  strong: "Solid",
};

export function litCount(mastery: Record<string, number>) {
  return CONCEPTS.filter((c) => (mastery[c.id] ?? 0) >= 0.05).length;
}
