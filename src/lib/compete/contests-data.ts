// Contests the learner can see: Ask Senior's own rounds, which run in the app, and rounds on other platforms,
// which Sen follows as a companion. Times are laid out relative to today so the page never shows a stale date.

export const HOSTS = ["Ask Senior", "LeetCode", "Codeforces", "CodeChef"] as const;
export type Host = (typeof HOSTS)[number];

export type CProblem = {
  label: string;
  /** Practice problem this maps to, for rounds that run in the app. */
  practiceId?: string;
  points: number;
  /** Rough share of participants who solve it, shown as the difficulty curve. */
  solvedPct: number;
};

export type Result = { rank: number; of: number; solved: number; penaltyMin: number; delta: number | null };

export type Contest = {
  id: string;
  name: string;
  host: Host;
  format: "Rated" | "Unrated" | "ICPC style";
  /** Days from today, then the clock time it starts. */
  day: number;
  h: number;
  m: number;
  durationMin: number;
  registered: number;
  blurb: string;
  topics: string[];
  problems: CProblem[];
  rules: string[];
  /** Where the round is played for platforms other than Ask Senior. */
  url?: string;
  /** What the learner scored, for rounds already over. Only shown outside the New view. */
  result?: Result;
};

const SCORING = "Points per problem. A wrong attempt adds 5 minutes of penalty. Ties break on total time.";

export const CONTESTS: Contest[] = [
  {
    id: "weekly-44",
    name: "Weekly Contest 44",
    host: "Ask Senior",
    format: "Rated",
    day: 0,
    h: 20,
    m: 0,
    durationMin: 90,
    registered: 2418,
    blurb: "Four problems in ninety minutes, built from the chapters the community studied this week.",
    topics: ["Two pointers", "Hashing", "Graphs"],
    problems: [
      { label: "A", practiceId: "two-sum", points: 100, solvedPct: 91 },
      { label: "B", practiceId: "group-anagrams", points: 200, solvedPct: 64 },
      { label: "C", practiceId: "three-sum", points: 300, solvedPct: 31 },
      { label: "D", practiceId: "num-islands", points: 400, solvedPct: 12 },
    ],
    rules: [SCORING, "Sen coaches your pace only. Hints and solutions are off until the round ends.", "Plagiarism checks run on every accepted solution."],
  },
  {
    id: "starters-191",
    name: "CodeChef Starters 191",
    host: "CodeChef",
    format: "Rated",
    day: 1,
    h: 20,
    m: 0,
    durationMin: 180,
    registered: 14200,
    blurb: "A long format with six problems. Good for building stamina.",
    topics: ["Greedy", "Math", "Strings"],
    problems: ["A", "B", "C", "D", "E", "F"].map((label, i) => ({ label, points: 100 * (i + 1), solvedPct: [88, 70, 48, 27, 12, 4][i] })),
    rules: ["Played on CodeChef. Sen tracks your pace beside it.", "Division 3 rules apply."],
    url: "https://www.codechef.com/contests",
  },
  {
    id: "cf-div2-990",
    name: "Codeforces Round 990 (Div. 2)",
    host: "Codeforces",
    format: "Rated",
    day: 2,
    h: 20,
    m: 5,
    durationMin: 120,
    registered: 22800,
    blurb: "Five problems, two hours. The classic Div. 2 rhythm.",
    topics: ["Implementation", "Greedy", "Binary search"],
    problems: ["A", "B", "C", "D", "E"].map((label, i) => ({ label, points: 500 * (i + 1), solvedPct: [92, 68, 40, 15, 5][i] })),
    rules: ["Played on Codeforces. Sen tracks your pace beside it.", "Hacks are open during the round."],
    url: "https://codeforces.com/contests",
  },
  {
    id: "graphs-sprint",
    name: "Graphs sprint",
    host: "Ask Senior",
    format: "Unrated",
    day: 4,
    h: 18,
    m: 0,
    durationMin: 45,
    registered: 612,
    blurb: "A short, unrated warm-up on BFS and DFS. A friendly first round if you have not done one.",
    topics: ["Graphs", "BFS", "DFS"],
    problems: [
      { label: "A", practiceId: "num-islands", points: 100, solvedPct: 78 },
      { label: "B", practiceId: "clone-graph", points: 200, solvedPct: 52 },
      { label: "C", practiceId: "course-schedule", points: 300, solvedPct: 24 },
    ],
    rules: [SCORING, "Unrated, so it never changes your rating. Sen can give hints for a 5 minute penalty."],
  },
  {
    id: "lc-weekly-477",
    name: "LeetCode Weekly 477",
    host: "LeetCode",
    format: "Rated",
    day: 5,
    h: 8,
    m: 0,
    durationMin: 90,
    registered: 31500,
    blurb: "Four problems on a Sunday morning. The one most students play.",
    topics: ["Arrays", "Heap", "DP"],
    problems: ["Q1", "Q2", "Q3", "Q4"].map((label, i) => ({ label, points: [3, 4, 5, 6][i], solvedPct: [89, 61, 26, 7][i] })),
    rules: ["Played on LeetCode. Sen tracks your pace beside it."],
    url: "https://leetcode.com/contest/",
  },
  {
    id: "weekly-43",
    name: "Weekly Contest 43",
    host: "Ask Senior",
    format: "Rated",
    day: -6,
    h: 20,
    m: 0,
    durationMin: 90,
    registered: 2210,
    blurb: "Binary search and stacks.",
    topics: ["Binary search", "Stack"],
    problems: [
      { label: "A", practiceId: "binary-search", points: 100, solvedPct: 90 },
      { label: "B", practiceId: "valid-parentheses", points: 200, solvedPct: 70 },
      { label: "C", practiceId: "daily-temperatures", points: 300, solvedPct: 35 },
      { label: "D", practiceId: "koko-bananas", points: 400, solvedPct: 14 },
    ],
    rules: [SCORING],
    result: { rank: 312, of: 2210, solved: 3, penaltyMin: 14, delta: 38 },
  },
  {
    id: "cf-div3-988",
    name: "Codeforces Round 988 (Div. 3)",
    host: "Codeforces",
    format: "Rated",
    day: -9,
    h: 20,
    m: 5,
    durationMin: 140,
    registered: 19100,
    blurb: "Seven problems, Div. 3.",
    topics: ["Implementation", "Math"],
    problems: ["A", "B", "C", "D", "E", "F", "G"].map((label, i) => ({ label, points: 100 * (i + 1), solvedPct: [94, 80, 62, 41, 22, 10, 3][i] })),
    rules: ["Played on Codeforces."],
    url: "https://codeforces.com/contests",
    result: { rank: 2840, of: 19100, solved: 4, penaltyMin: 63, delta: 21 },
  },
  {
    id: "lc-weekly-475",
    name: "LeetCode Weekly 475",
    host: "LeetCode",
    format: "Rated",
    day: -14,
    h: 8,
    m: 0,
    durationMin: 90,
    registered: 29800,
    blurb: "Arrays and heaps.",
    topics: ["Arrays", "Heap"],
    problems: ["Q1", "Q2", "Q3", "Q4"].map((label, i) => ({ label, points: [3, 4, 5, 6][i], solvedPct: [90, 58, 24, 6][i] })),
    rules: ["Played on LeetCode."],
    url: "https://leetcode.com/contest/",
    result: { rank: 4120, of: 29800, solved: 2, penaltyMin: 9, delta: -12 },
  },
];

export const CONTEST_BY_ID = Object.fromEntries(CONTESTS.map((c) => [c.id, c])) as Record<string, Contest>;

/** The round the page treats as "this week's" for previews. */
export const FEATURED_ID = "weekly-44";

const DAY = 86_400_000;

/** When a round starts and ends, laid out against `today`'s date so the schedule always looks current. */
export function times(c: Contest, today: Date) {
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() + c.day, c.h, c.m);
  return { start, end: new Date(start.getTime() + c.durationMin * 60_000) };
}

export type Phase = "upcoming" | "live" | "ended";

/** `today` is the real date the schedule is laid out against. `now` may be shifted when previewing a live round. */
export function phaseOf(c: Contest, now: Date, today: Date): Phase {
  const { start, end } = times(c, today);
  return now < start ? "upcoming" : now < end ? "live" : "ended";
}

export function startsIn(c: Contest, now: Date, today: Date) {
  return times(c, today).start.getTime() - now.getTime();
}

export function fmtCountdown(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return { d: Math.floor(s / 86400), h: Math.floor((s % 86400) / 3600), m: Math.floor((s % 3600) / 60), s: s % 60 };
}

export function fmtIn(ms: number) {
  const { d, h, m } = fmtCountdown(ms);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

export function fmtDuration(min: number) {
  return min >= 60 ? `${Math.floor(min / 60)}h${min % 60 ? ` ${min % 60}m` : ""}` : `${min}m`;
}

export function fmtWhen(c: Contest, today: Date) {
  const { start } = times(c, today);
  const diff = Math.round((new Date(start.getFullYear(), start.getMonth(), start.getDate()).getTime() - new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()) / DAY);
  const t = start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
  const day = diff === 0 ? "Today" : diff === 1 ? "Tomorrow" : diff === -1 ? "Yesterday" : start.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short" });
  return `${day}, ${t}`;
}

/** Sample standings. People you know come first, then a spread down the field. Deterministic so it does not flicker. */
export const STANDINGS = [
  { id: "aarav", name: "Aarav Mehta", solved: 4, penalty: 71 },
  { id: "isha", name: "Isha Rao", solved: 3, penalty: 52 },
  { id: "kabir", name: "Kabir Singh", solved: 3, penalty: 88 },
  { id: "meera", name: "Meera Nair", solved: 2, penalty: 40 },
  { id: "rohan", name: "Rohan Das", solved: 2, penalty: 66 },
];
