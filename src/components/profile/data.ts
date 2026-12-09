export const TODAY = new Date(Date.UTC(2026, 10, 2));

function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const profile = {
  name: "Shiva Bajpai",
  handle: "shivabajpai",
  initials: "SB",
  avatar: "/shiva.png",
  plan: "Free",
  verified: true,
  openTo: "Open to SDE internships",
  college: "Amity University, Lucknow",
  gradYear: 2027,
  city: "Lucknow, India",
  joined: "Joined March 2025",
  bio: "Final-year CSE. Grinding DSA for placements, slowly falling in love with graphs. Usually solving at 10 pm with coffee ☕️ :)",
  links: [
    { kind: "github", label: "github.com/shivabajpai" },
    { kind: "linkedin", label: "linkedin.com/in/shivabajpai" },
    { kind: "web", label: "shiva.dev" },
  ] as const,
  streak: 12,
  bestStreak: 41,
  globalRank: 4812,
};

export const stats = [
  { id: "solved", label: "Problems solved", value: "342", foot: "+18 this week", trend: "up" as const },
  { id: "streak", label: "Current streak", value: "12 days", foot: "Best 41 days", trend: "flat" as const },
  { id: "hours", label: "Learning hours", value: "186h", foot: "+6.5h this week", trend: "up" as const },
  { id: "rating", label: "Senior rating", value: "1,642", foot: "Specialist", trend: "tier" as const },
  { id: "global", label: "Global rank", value: "#4,812", foot: "Top 8%", trend: "flat" as const },
  { id: "college", label: "College rank", value: "#23", foot: "of 1,284", trend: "flat" as const },
];

export type HeatMode = "learning" | "practice" | "contests";

export const HEAT_MODES: { id: HeatMode; label: string; unit: (n: number) => string; levels: number[] }[] = [
  { id: "learning", label: "Learning", unit: (n) => `${n} min learned`, levels: [1, 20, 40, 70] },
  { id: "practice", label: "Practice", unit: (n) => `${n} problem${n === 1 ? "" : "s"} solved`, levels: [1, 2, 4, 7] },
  { id: "contests", label: "Contests", unit: (n) => `${n} contest${n === 1 ? "" : "s"}`, levels: [1, 1, 2, 2] },
];

export const WEEKS = 53;

export type Day = { date: Date; value: number; future: boolean };

export function buildActivity(mode: HeatMode): Day[] {
  const rand = mulberry32(mode === "learning" ? 7 : mode === "practice" ? 19 : 31);
  const end = new Date(TODAY);
  end.setUTCDate(end.getUTCDate() + (6 - end.getUTCDay()));
  const start = new Date(end);
  start.setUTCDate(start.getUTCDate() - (WEEKS * 7 - 1));

  const days: Day[] = [];
  for (let i = 0; i < WEEKS * 7; i++) {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + i);
    const future = date > TODAY;
    const daysAgo = Math.round((TODAY.getTime() - date.getTime()) / 86400000);
    const ramp = 0.45 + 0.55 * (1 - daysAgo / (WEEKS * 7));
    const r = rand();
    let value = 0;
    if (!future) {
      if (mode === "learning") value = r < 0.22 * (2 - ramp) ? 0 : Math.round(10 + rand() * 95 * ramp);
      if (mode === "practice") value = r < 0.35 * (2 - ramp) ? 0 : Math.max(1, Math.round(rand() * 8 * ramp));
      if (mode === "contests") value = date.getUTCDay() === 0 && r < 0.6 ? 1 : date.getUTCDay() === 3 && r < 0.18 ? 1 : 0;
      if (mode !== "contests" && daysAgo < profile.streak) value = Math.max(value, mode === "learning" ? 25 : 2);
      if (mode !== "contests" && daysAgo === profile.streak) value = 0;
    }
    days.push({ date, value, future });
  }
  return days;
}

export const RATING_TIERS = [
  {
    name: "Pupil",
    from: 0,
    to: 1300,
    color: "var(--tier-pupil, #5ca385)",
    ink: "var(--tier-pupil-fg, #1b674c)",
    deep: "var(--tier-pupil-deep, #184735)",
    light: "var(--tier-pupil-light, #ace7cc)",
  },
  {
    name: "Specialist",
    from: 1300,
    to: 1800,
    color: "var(--tier-specialist, #4896d3)",
    ink: "var(--tier-specialist-fg, #005f99)",
    deep: "var(--tier-specialist-deep, #014069)",
    light: "var(--tier-specialist-light, #b7dcfd)",
  },
  {
    name: "Expert",
    from: 1800,
    to: 2100,
    color: "var(--tier-expert, #7974c5)",
    ink: "var(--tier-expert-fg, #534a9c)",
    deep: "var(--tier-expert-deep, #37306c)",
    light: "var(--tier-expert-light, #d3d3fe)",
  },
  {
    name: "Master",
    from: 2100,
    to: 3000,
    color: "var(--tier-master, #dcab53)",
    ink: "var(--tier-master-fg, #825b00)",
    deep: "var(--tier-master-deep, #563e0e)",
    light: "var(--tier-master-light, #ffdfa8)",
  },
] as const;

export type RatingTier = (typeof RATING_TIERS)[number];

export const tint = (color: string, pct: number) => `color-mix(in oklab, ${color} ${pct}%, transparent)`;

export function tierFor(rating: number) {
  return RATING_TIERS.find((t) => rating < t.to) ?? RATING_TIERS[RATING_TIERS.length - 1];
}

export const CONTEST_PROBLEMS = 4;

export const ratingHistory = [
  { contest: "Weekly 27", solved: 1, date: "Jan 18", rating: 1186, rank: 3104 },
  { contest: "Weekly 28", solved: 2, date: "Feb 01", rating: 1214, rank: 2651 },
  { contest: "Weekly 29", solved: 1, date: "Feb 15", rating: 1199, rank: 3388 },
  { contest: "Weekly 30", solved: 2, date: "Mar 01", rating: 1262, rank: 1904 },
  { contest: "Weekly 31", solved: 2, date: "Mar 22", rating: 1305, rank: 1712 },
  { contest: "Biweekly 12", solved: 2, date: "Apr 05", rating: 1288, rank: 2240 },
  { contest: "Weekly 33", solved: 3, date: "Apr 26", rating: 1347, rank: 1380 },
  { contest: "Weekly 34", solved: 3, date: "May 17", rating: 1402, rank: 1122 },
  { contest: "Weekly 35", solved: 2, date: "Jun 07", rating: 1389, rank: 1655 },
  { contest: "Weekly 36", solved: 3, date: "Jun 28", rating: 1451, rank: 864 },
  { contest: "Biweekly 15", solved: 3, date: "Jul 19", rating: 1498, rank: 702 },
  { contest: "Weekly 38", solved: 2, date: "Aug 09", rating: 1476, rank: 1210 },
  { contest: "Weekly 39", solved: 3, date: "Aug 30", rating: 1533, rank: 590 },
  { contest: "Weekly 40", solved: 3, date: "Sep 20", rating: 1581, rank: 471 },
  { contest: "Weekly 41", solved: 3, date: "Oct 11", rating: 1608, rank: 512 },
  { contest: "Weekly 42", solved: 3, date: "Oct 25", rating: 1642, rank: 388 },
];

export const topics = [
  { name: "Arrays & Hashing", short: "Arrays", score: 86, prev: 79 },
  { name: "Strings", short: "Strings", score: 64, prev: 60 },
  { name: "Two pointers", short: "Pointers", score: 78, prev: 66 },
  { name: "Binary search", short: "Binary search", score: 69, prev: 70 },
  { name: "Trees", short: "Trees", score: 58, prev: 47 },
  { name: "Graphs", short: "Graphs", score: 41, prev: 33 },
  { name: "Greedy", short: "Greedy", score: 52, prev: 51 },
  { name: "Dynamic programming", short: "DP", score: 27, prev: 22 },
];

export function levelFor(score: number) {
  if (score >= 80) return "Expert";
  if (score >= 60) return "Advanced";
  if (score >= 35) return "Intermediate";
  return "Beginner";
}

export type Platform = {
  id: string;
  name: string;
  logo: "leetcode" | "codeforces" | "codechef";
  handle?: string;
  rating?: number;
  maxRating?: number;
  solved?: number;
  status: "synced" | "error" | "unlinked";
  note?: string;
};

export const platforms: Platform[] = [
  { id: "lc", name: "LeetCode", logo: "leetcode", handle: "shiva_b", rating: 1874, maxRating: 1912, solved: 286, status: "synced", note: "Synced 2h ago" },
  { id: "cf", name: "Codeforces", logo: "codeforces", handle: "shivab", rating: 1398, maxRating: 1421, solved: 163, status: "synced", note: "Synced yesterday" },
  { id: "cc", name: "CodeChef", logo: "codechef", handle: "shiva27", rating: 1716, maxRating: 1716, solved: 74, status: "error", note: "Profile is private on CodeChef. Make it public, then retry." },
];

export type BadgeTier = "gold" | "silver" | "bronze" | "cyan" | "violet" | "rose";
export type BadgeShape = "hex" | "shield" | "seal" | "round" | "diamond" | "arch";

export type Badge = {
  id: string;
  label: string;
  detail: string;
  tier: BadgeTier;
  shape: BadgeShape;
  earned: boolean;
  progress?: { value: number; goal: number };
};

export const badges: Badge[] = [
  { id: "streak30", label: "30-day streak", detail: "Earned Aug 2026", tier: "gold", shape: "seal", earned: true },
  { id: "top10", label: "Top 10%", detail: "Weekly 39", tier: "cyan", shape: "shield", earned: true },
  { id: "hundred", label: "300 solved", detail: "Earned Oct 2026", tier: "silver", shape: "hex", earned: true },
  { id: "helper", label: "Helper", detail: "25 answers upvoted", tier: "violet", shape: "round", earned: true },
  { id: "first", label: "First contest", detail: "Weekly 27", tier: "bronze", shape: "diamond", earned: true },
  { id: "knight", label: "Knight", detail: "Contest rating", tier: "gold", shape: "shield", earned: false, progress: { value: 1642, goal: 1800 } },
];

export const certificates = [
  { title: "C++ for Problem Solving", glyph: "cpp" as const, issuer: "Ask Senior · Course", date: "Jun 2026", id: "AS-4M8P-9LTA" },
  { title: "Python for Problem Solving", glyph: "python" as const, issuer: "Ask Senior · Course", date: "Mar 2026", id: "AS-1D5B-4RTX" },
  { title: "Java for Problem Solving", glyph: "java" as const, issuer: "Ask Senior · Course", date: "Jan 2026", id: "AS-6J9Q-3WMV" },
  { title: "Recursion & Backtracking", glyph: "recursion" as const, issuer: "Ask Senior · Course", date: "Oct 2026", id: "AS-8N2V-5HQP" },
  { title: "Arrays & Hashing", glyph: "array" as const, issuer: "Ask Senior · Bootcamp track", date: "Sep 2026", id: "AS-7F3K-2QXD" },
];

export const completeness = [
  { label: "Add a bio", done: true },
  { label: "Add your college", done: true },
  { label: "Link a coding platform", done: true },
  { label: "Upload a profile photo", done: true },
  { label: "Earn your first certificate", done: true },
];

const HOUR_PROFILE = [3, 1, 0, 0, 0, 0, 1, 3, 4, 3, 3, 3, 4, 4, 3, 3, 4, 5, 5, 6, 7, 9, 10, 8];

export const STUDY_WINDOW = { from: 21, to: 22, label: "9–11 pm", boost: 31 };
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export function buildStudyGrid() {
  const rand = mulberry32(11);
  return DAY_NAMES.map((_, d) =>
    HOUR_PROFILE.map((base, h) => {
      const weekend = d >= 5;
      const mult = d === 5 ? 1.2 : d === 6 ? 0.9 : 1;
      const daytime = weekend && h >= 10 && h <= 17 ? 1.6 : 0;
      const v = (base + daytime) * mult * (0.55 + rand() * 0.9);
      return Math.max(0, Math.min(9, Math.round(v / 1.15)));
    }),
  );
}

export const solvedBreakdown = { easy: 168, medium: 142, hard: 32, week: 18 };
export const learningWeeks = { hours: 186, week: 6.5, bars: [3.5, 4.2, 5.1, 3.8, 4.9, 6.0, 5.4, 6.5] };
export const accuracyStat = { value: 82, lastMonth: 79, days: [78, 80, 77, 83, 81, 85, 82] };
export const collegeStat = { rank: 23, of: 1284 };
