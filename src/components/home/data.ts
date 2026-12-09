import type { PinArtKind } from "../pin-art";

export const goal = {
  minutes: 30,
  doneBeforePlan: 18,
  pace: "On track",
  target: "Dec 15",
};

type Difficulty = "Easy" | "Medium" | "Hard";

export type PlanTask = {
  id: string;
  kind: "chapter" | "practice" | "daily" | "revision";
  label: string;
  title: string;
  meta: string;
  minutes: number;
  cta: string;
  href: string;
  done: boolean;
  progress?: number;
  problems?: { name: string; difficulty: Difficulty }[];
  tags?: string[];
  difficulty?: Difficulty;
  solveRate?: number;
  note?: string;
  reason: string;
};

export const plan: PlanTask[] = [
  {
    id: "chapter",
    kind: "chapter",
    label: "Chapter",
    title: "Two pointers on sorted arrays",
    meta: "Arrays & Hashing · Ch. 4 of 12",
    minutes: 12,
    cta: "Resume chapter",
    href: "/learn/my",
    done: false,
    progress: 62,
    reason: "It's your next chapter, and you're 2 checkpoints from finishing it.",
    note: "2 of 5 checkpoints done. Next: moving the right pointer when the sum is too big.",
  },
  {
    id: "practice",
    kind: "practice",
    label: "Practice",
    title: "Two-pointer set",
    meta: "4 problems picked for this chapter",
    minutes: 35,
    cta: "Start set",
    href: "/practice/problems",
    done: false,
    reason: "Locks in two pointers while it's still fresh.",
    problems: [
      { name: "Two Sum II", difficulty: "Easy" },
      { name: "Valid Palindrome", difficulty: "Easy" },
      { name: "3Sum", difficulty: "Medium" },
      { name: "Sort Colors", difficulty: "Medium" },
    ],
  },
  {
    id: "daily",
    kind: "daily",
    label: "Daily question",
    title: "Container With Most Water",
    meta: "12,480 solved today",
    minutes: 15,
    cta: "Solve",
    href: "/practice/daily",
    done: false,
    difficulty: "Medium",
    tags: ["Two pointers", "Greedy"],
    solveRate: 54,
    reason: "Keeps your 12-day streak going.",
  },
  {
    id: "revision",
    kind: "revision",
    label: "Revision",
    title: "Binary search, 3 cards",
    meta: "You missed 3 questions this week",
    minutes: 5,
    cta: "Start revision",
    href: "/practice/quizzes",
    done: false,
    reason: "Binary search is your weakest topic at 61%.",
    note: "Mostly off-by-one errors on the lower bound. Spaced repetition says today.",
  },
];

export const announcement = {
  label: "New",
  title: "System Design bootcamp",
  text: "Opens Nov 20. Pro members get early access.",
  href: "/learn/bootcamps",
};

export const contests = [
  { id: "c43", name: "Weekly Contest 43", host: "Ask Senior" as const, when: "8:00 pm", countdown: "2h 14m", soon: true, registered: false },
  { id: "cc190", name: "CodeChef Starters 190", host: "CodeChef" as const, when: "Wed, 8:00 pm", countdown: "1 day", registered: false },
  { id: "cf1021", name: "Codeforces Round 1021", host: "Codeforces" as const, when: "Fri, 8:05 pm", countdown: "3 days", registered: false },
  { id: "lc476", name: "LeetCode Weekly 476", host: "LeetCode" as const, when: "Sun, 8:00 am", countdown: "5 days", registered: true },
];

export const league = {
  name: "Gold",
  rank: 4,
  of: 30,
  xp: 1240,
  promoteTop: 5,
  endsIn: "2d 6h",
};

export const friends = [
  { name: "Aarav", initials: "AM", hue: 160, activity: "solved Trapping Rain Water", when: "12m" },
  { name: "Isha", initials: "IR", hue: 300, activity: "hit a 30-day streak", when: "1h" },
  { name: "Kabir", initials: "KS", hue: 45, activity: "finished Graphs, Ch. 7", when: "3h" },
];

export const week = {
  time: { days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Today"], minutes: [32, 45, 20, 60, 38, 55, 18], goal: 30, lastWeek: 230 },
  chapters: { done: 3, target: 4, lastWeek: 2, recent: ["Ch. 3 · Prefix sums", "Ch. 2 · Hash maps"] },
  solved: { easy: 9, medium: 7, hard: 2, lastWeek: 13 },
  accuracy: { daily: [88, 80, 84, 79, 85, 76, 82], value: 82, lastWeek: 85, weakest: { topic: "Binary search", score: 61 } },
};

export const bootcamps: {
  id: string;
  title: string;
  mode: string;
  progress: number;
  kind: "live" | "self";
  nextTitle: string;
  nextWhen: string;
  cta: string;
  art: PinArtKind;
}[] = [
  { id: "pb27", title: "Placement Bootcamp '27", mode: "Cohort · week 6 of 16", progress: 38, kind: "live", nextTitle: "Mock interview", nextWhen: "Thu, 7:00 pm · in 2 days", cta: "Remind me", art: "bootcamp" },
  { id: "dsa", title: "DSA Foundations", mode: "Self-paced", progress: 71, kind: "self", nextTitle: "Hashing deep dive", nextWhen: "18 min", cta: "Resume", art: "graph" },
];

export const liveRoom = {
  name: "Night Owls",
  topic: "Graphs, Ch. 7",
  online: 6,
  avatars: [
    { initials: "AM", hue: 160 },
    { initials: "IR", hue: 300 },
    { initials: "KS", hue: 45 },
  ],
  href: "/community/rooms",
};

export const newUser = {
  weeks: 8,
  minutesPerDay: 45,
  endsOn: "Dec 28",
  firstMinutes: 12,
  path: [
    { name: "Arrays", week: "Week 1" },
    { name: "Strings", week: "Week 2" },
    { name: "Two pointers", week: "Weeks 3–4" },
    { name: "Trees", week: "Weeks 5–6" },
    { name: "Graphs", week: "Weeks 7–8" },
  ],
  firstDay: [
    { id: "learn", title: "Learn", meta: "Arrays, chapter 1", minutes: 12, href: "/learn/bootcamps" },
    { id: "practice", title: "Practice", meta: "3 easy problems", minutes: 20, href: "/practice/problems" },
    { id: "daily", title: "Daily question", meta: "One warm-up problem", minutes: 10, href: "/practice/daily" },
  ],
  checklist: [
    { id: "goal", label: "Set your daily goal", meta: "45 minutes a day", done: true, href: "/me/settings" },
    { id: "skill", label: "Take the 6-question skill check", meta: "3 min · sets your starting point", done: false, href: "/learn/roadmaps" },
    { id: "platform", label: "Link a coding platform", meta: "LeetCode, Codeforces, CodeChef", done: false, href: "/me/profile" },
    { id: "college", label: "Join your college workspace", meta: "Use your college email", done: false, href: "/me/settings" },
  ],
};

export const away = {
  daysAway: 9,
  freezesUsed: 2,
  freezesLeft: 1,
  bestStreak: 41,
  goalMinutes: 10,
  tasks: [
    { id: "w1", title: "Recap: Two pointers", meta: "3 flashcards from your last chapter", minutes: 5 },
    { id: "w2", title: "One easy problem", meta: "Valid Palindrome", minutes: 5 },
  ],
};

export const finished = {
  streak: 13,
  next: [
    { id: "hard", title: "A harder set", meta: "4 hard problems · 40 min", href: "/practice/problems" },
    { id: "chapter", title: "Preview the next chapter", meta: "Sliding window · 14 min", href: "/learn/my" },
    { id: "contest", title: "Weekly Contest 43", meta: "Tonight, 8:00 pm · rated", href: "/compete/contests" },
  ],
};
