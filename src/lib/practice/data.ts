export type Difficulty = "Easy" | "Medium" | "Hard";

export type Problem = {
  id: string;
  title: string;
  diff: Difficulty;
  topic: string;
  pattern: string;
  companies: string[];
  acc: number;
};

const P = (id: string, title: string, diff: Difficulty, topic: string, pattern: string, companies: string[], acc: number): Problem => ({ id, title, diff, topic, pattern, companies, acc });

export const PROBLEMS: Problem[] = [
  P("two-sum", "Two Sum", "Easy", "Arrays & Hashing", "Hash map", ["Google", "Amazon", "Meta"], 51),
  P("contains-duplicate", "Contains Duplicate", "Easy", "Arrays & Hashing", "Hash set", ["Amazon", "Microsoft"], 62),
  P("valid-anagram", "Valid Anagram", "Easy", "Arrays & Hashing", "Frequency count", ["Amazon", "Adobe"], 64),
  P("group-anagrams", "Group Anagrams", "Medium", "Arrays & Hashing", "Hash map", ["Amazon", "Uber", "Meta"], 67),
  P("top-k-frequent", "Top K Frequent Elements", "Medium", "Heap", "Bucket sort", ["Amazon", "Google"], 63),
  P("product-except-self", "Product of Array Except Self", "Medium", "Arrays & Hashing", "Prefix products", ["Amazon", "Microsoft", "Adobe"], 66),
  P("best-time-stock", "Best Time to Buy and Sell Stock", "Easy", "Arrays & Hashing", "One pass", ["Amazon", "Google", "Meta"], 54),
  P("max-subarray", "Maximum Subarray", "Medium", "Arrays & Hashing", "Kadane", ["Amazon", "Microsoft", "Flipkart"], 50),
  P("valid-palindrome", "Valid Palindrome", "Easy", "Two Pointers", "Two pointers", ["Meta", "Microsoft"], 48),
  P("two-sum-ii", "Two Sum II", "Medium", "Two Pointers", "Two pointers", ["Amazon", "Meta"], 62),
  P("three-sum", "3Sum", "Medium", "Two Pointers", "Sort and two pointers", ["Amazon", "Google", "Meta"], 36),
  P("container-water", "Container With Most Water", "Medium", "Two Pointers", "Two pointers", ["Amazon", "Google"], 56),
  P("binary-search", "Binary Search", "Easy", "Binary Search", "Binary search", ["Amazon", "Microsoft"], 57),
  P("rotated-search", "Search in Rotated Sorted Array", "Medium", "Binary Search", "Modified binary search", ["Amazon", "Meta", "Microsoft"], 39),
  P("koko-bananas", "Koko Eating Bananas", "Medium", "Binary Search", "Binary search on answer", ["Amazon", "Flipkart"], 49),
  P("reverse-list", "Reverse Linked List", "Easy", "Linked List", "Pointer reversal", ["Amazon", "Microsoft", "Adobe"], 79),
  P("merge-two-lists", "Merge Two Sorted Lists", "Easy", "Linked List", "Dummy node", ["Amazon", "Microsoft"], 64),
  P("list-cycle", "Linked List Cycle", "Easy", "Linked List", "Fast and slow", ["Amazon", "Adobe"], 52),
  P("lru-cache", "LRU Cache", "Medium", "Linked List", "Hash map and list", ["Amazon", "Google", "Uber", "Meta"], 43),
  P("valid-parentheses", "Valid Parentheses", "Easy", "Stack", "Stack", ["Amazon", "Meta", "Microsoft"], 41),
  P("daily-temperatures", "Daily Temperatures", "Medium", "Stack", "Monotonic stack", ["Amazon", "Google"], 66),
  P("invert-tree", "Invert Binary Tree", "Easy", "Trees", "DFS", ["Google", "Amazon"], 76),
  P("max-depth", "Maximum Depth of Binary Tree", "Easy", "Trees", "DFS", ["Amazon", "Microsoft"], 75),
  P("level-order", "Binary Tree Level Order Traversal", "Medium", "Trees", "BFS", ["Amazon", "Meta", "Microsoft"], 65),
  P("validate-bst", "Validate Binary Search Tree", "Medium", "Trees", "DFS with bounds", ["Amazon", "Meta"], 32),
  P("lca", "Lowest Common Ancestor", "Medium", "Trees", "DFS", ["Meta", "Amazon", "Microsoft"], 63),
  P("num-islands", "Number of Islands", "Medium", "Graphs", "Grid BFS or DFS", ["Amazon", "Google", "Meta", "Flipkart"], 61),
  P("clone-graph", "Clone Graph", "Medium", "Graphs", "DFS and hash map", ["Meta", "Google"], 54),
  P("course-schedule", "Course Schedule", "Medium", "Graphs", "Topological sort", ["Amazon", "Google", "Uber"], 47),
  P("word-ladder", "Word Ladder", "Hard", "Graphs", "BFS", ["Amazon", "Google", "Uber"], 37),
  P("climbing-stairs", "Climbing Stairs", "Easy", "Dynamic Programming", "1D DP", ["Amazon", "Adobe"], 53),
  P("house-robber", "House Robber", "Medium", "Dynamic Programming", "1D DP", ["Amazon", "Google"], 50),
  P("coin-change", "Coin Change", "Medium", "Dynamic Programming", "Unbounded knapsack", ["Amazon", "Google", "Flipkart"], 45),
  P("lis", "Longest Increasing Subsequence", "Medium", "Dynamic Programming", "DP with binary search", ["Microsoft", "Amazon"], 52),
  P("edit-distance", "Edit Distance", "Hard", "Dynamic Programming", "2D DP", ["Google", "Amazon", "Microsoft"], 55),
  P("merge-k-lists", "Merge k Sorted Lists", "Hard", "Heap", "Min heap", ["Amazon", "Google", "Meta"], 54),
  P("trapping-rain", "Trapping Rain Water", "Hard", "Two Pointers", "Two pointers", ["Amazon", "Google", "Meta", "Microsoft"], 63),
];

export const PROBLEM_BY_ID = Object.fromEntries(PROBLEMS.map((p) => [p.id, p])) as Record<string, Problem>;

export const INITIAL_SOLVED = ["two-sum", "contains-duplicate", "valid-anagram", "valid-palindrome", "two-sum-ii", "binary-search", "reverse-list", "valid-parentheses", "invert-tree", "max-depth", "best-time-stock", "climbing-stairs"];
export const ATTEMPTED = ["group-anagrams", "three-sum", "num-islands"];

export const TOPICS = [...new Set(PROBLEMS.map((p) => p.topic))];
export const COMPANIES = [...new Set(PROBLEMS.flatMap((p) => p.companies))].sort();

export type ArtKind = "night" | "graph" | "grid" | "flag" | "panel" | "book" | "sunrise";

export type Sheet = {
  slug: string;
  title: string;
  by: string;
  tag: "Placements" | "Topic";
  art: ArtKind;
  blurb: string;
  sections: { title: string; ids: string[] }[];
};

export const SHEETS: Sheet[] = [
  {
    slug: "placement-essentials",
    title: "Placement Essentials",
    by: "Your college",
    tag: "Placements",
    art: "panel",
    blurb: "The questions your campus recruiters keep asking, in the order that builds on itself.",
    sections: [
      { title: "Arrays and hashing", ids: ["two-sum", "contains-duplicate", "valid-anagram", "group-anagrams", "product-except-self"] },
      { title: "Two pointers", ids: ["valid-palindrome", "two-sum-ii", "three-sum"] },
      { title: "Linked lists", ids: ["reverse-list", "merge-two-lists", "list-cycle"] },
      { title: "Stack", ids: ["valid-parentheses", "daily-temperatures"] },
      { title: "Trees", ids: ["invert-tree", "max-depth", "level-order"] },
      { title: "Dynamic programming", ids: ["climbing-stairs", "house-robber"] },
    ],
  },
  {
    slug: "interview-core",
    title: "Interview Core",
    by: "Ask Senior",
    tag: "Placements",
    art: "book",
    blurb: "Three weeks that cover every pattern a product-company interview leans on.",
    sections: [
      { title: "Week 1 · Foundations", ids: ["two-sum", "group-anagrams", "three-sum", "binary-search", "max-subarray"] },
      { title: "Week 2 · Structures", ids: ["valid-parentheses", "reverse-list", "lru-cache", "level-order", "top-k-frequent"] },
      { title: "Week 3 · Patterns", ids: ["num-islands", "course-schedule", "coin-change", "merge-k-lists"] },
    ],
  },
  {
    slug: "graphs-trees",
    title: "Graphs and Trees",
    by: "Ask Senior",
    tag: "Topic",
    art: "graph",
    blurb: "From a simple DFS to topological sort, one idea at a time.",
    sections: [
      { title: "Trees", ids: ["invert-tree", "max-depth", "level-order", "validate-bst", "lca"] },
      { title: "Graphs", ids: ["num-islands", "clone-graph", "course-schedule", "word-ladder"] },
    ],
  },
];

export const SHEET_BY_SLUG = Object.fromEntries(SHEETS.map((s) => [s.slug, s])) as Record<string, Sheet>;

export const sheetIds = (s: Sheet) => s.sections.flatMap((x) => x.ids);

export function sheetProgress(s: Sheet, solved: ReadonlySet<string>) {
  const ids = sheetIds(s);
  const done = ids.filter((id) => solved.has(id)).length;
  const next = ids.find((id) => !solved.has(id));
  const mix = { Easy: 0, Medium: 0, Hard: 0 } as Record<Difficulty, number>;
  ids.forEach((id) => (mix[PROBLEM_BY_ID[id].diff] += 1));
  return { total: ids.length, done, pct: ids.length ? Math.round((done / ids.length) * 100) : 0, next, mix, hours: Math.max(1, Math.round(ids.length * 0.45)) };
}

export function sectionProgress(s: Sheet, solved: ReadonlySet<string>) {
  const parts = s.sections.map((sec) => ({ title: sec.title, total: sec.ids.length, done: sec.ids.filter((id) => solved.has(id)).length }));
  const current = parts.findIndex((x) => x.done < x.total);
  return { parts, current: current === -1 ? parts.length - 1 : current };
}
