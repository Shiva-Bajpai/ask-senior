// ICPC Arena: offline coding contests that Ask Senior runs with colleges and clubs, as practice for ICPC.
// A learner finds an event, applies, and the organisers approve them from the admin panel. Only then do the
// venue, pass and full details open up. These events are sample data until the admin panel is connected.

export const CITIES = ["Lucknow", "Delhi NCR", "Bengaluru"] as const;
export type City = (typeof CITIES)[number];

export type ArenaEvent = {
  id: string;
  title: string;
  host: string;
  hostKind: "College" | "Club";
  city: City;
  /** Shown only once the learner is approved. */
  venue: string;
  /** Days from today, then the clock time the contest starts. */
  day: number;
  h: number;
  m: number;
  durationMin: number;
  problems: number;
  capacity: number;
  seatsLeft: number;
  about: string;
  eligibility: string;
  ranking: string;
  bring: string[];
  /** The organiser to write to, shown once approved. */
  contact: string;
  standings?: { name: string; program: string; solved: number; penalty: number }[];
};

export const ARENA_EVENTS: ArenaEvent[] = [
  {
    id: "elysium-open",
    title: "Elysium Coding Open",
    host: "Elysium Institute of Technology",
    hostKind: "College",
    city: "Lucknow",
    venue: "Computing Lab A",
    day: 6,
    h: 10,
    m: 0,
    durationMin: 90,
    problems: 3,
    capacity: 120,
    seatsLeft: 38,
    about: "A campus contest in the ICPC style. Three problems, one laptop, and the same rules you will meet at a regional.",
    eligibility: "Open to registered Elysium students across programs.",
    ranking: "Solved problems first, then the total penalty time.",
    bring: ["Your laptop and charger", "College ID card", "Your approval pass from this page"],
    contact: "arena@elysium.example",
  },
  {
    id: "cp-club-night",
    title: "CP Club Night",
    host: "Lakeview Engineering College",
    hostKind: "Club",
    city: "Lucknow",
    venue: "Seminar Hall 2",
    day: 9,
    h: 17,
    m: 30,
    durationMin: 120,
    problems: 4,
    capacity: 80,
    seatsLeft: 12,
    about: "The Competitive Programming Club's evening round, open to students from nearby colleges.",
    eligibility: "Open to students of any college in the city.",
    ranking: "Solved problems first, then the total penalty time.",
    bring: ["Your laptop and charger", "College ID card", "Your approval pass from this page"],
    contact: "cpclub@lakeview.example",
  },
  {
    id: "ncr-warmup",
    title: "ICPC Warm-up Round",
    host: "Harbor City University",
    hostKind: "College",
    city: "Delhi NCR",
    venue: "Auditorium Annex",
    day: 12,
    h: 10,
    m: 0,
    durationMin: 150,
    problems: 4,
    capacity: 150,
    seatsLeft: 64,
    about: "A longer warm-up built for students who plan to sit the ICPC regionals this year.",
    eligibility: "Open to second and third year students.",
    ranking: "Solved problems first, then the total penalty time.",
    bring: ["Your laptop and charger", "College ID card", "Your approval pass from this page"],
    contact: "events@harborcity.example",
  },
  {
    id: "blr-day",
    title: "Summit Algorithm Day",
    host: "Summit Institute",
    hostKind: "College",
    city: "Bengaluru",
    venue: "Block C, Lab 4",
    day: 8,
    h: 9,
    m: 30,
    durationMin: 120,
    problems: 4,
    capacity: 100,
    seatsLeft: 0,
    about: "A full day of problems and a talk from a past regional finalist.",
    eligibility: "Open to registered Summit students.",
    ranking: "Solved problems first, then the total penalty time.",
    bring: ["Your laptop and charger", "College ID card"],
    contact: "arena@summit.example",
  },
  {
    id: "elysium-open-spring",
    title: "Elysium Coding Open, spring",
    host: "Elysium Institute of Technology",
    hostKind: "College",
    city: "Lucknow",
    venue: "Computing Lab A",
    day: -20,
    h: 10,
    m: 0,
    durationMin: 90,
    problems: 3,
    capacity: 120,
    seatsLeft: 0,
    about: "Final standings for the offline event. Ranked by solved problems, then penalty time.",
    eligibility: "Open to registered Elysium students across programs.",
    ranking: "Solved problems first, then the total penalty time.",
    bring: [],
    contact: "arena@elysium.example",
    standings: [
      { name: "Meera Nair", program: "B.Tech", solved: 3, penalty: 58 },
      { name: "Kabir Singh", program: "MCA", solved: 3, penalty: 71 },
      { name: "Ananya Mehta", program: "MCA", solved: 2, penalty: 46 },
      { name: "Reva Shah", program: "BBA", solved: 2, penalty: 65 },
      { name: "Dev Patel", program: "B.Tech", solved: 2, penalty: 83 },
      { name: "Isha Rao", program: "B.Sc", solved: 1, penalty: 29 },
    ],
  },
];

export const ARENA_BY_ID = Object.fromEntries(ARENA_EVENTS.map((e) => [e.id, e])) as Record<string, ArenaEvent>;

export function arenaStart(e: ArenaEvent, today: Date) {
  return new Date(today.getFullYear(), today.getMonth(), today.getDate() + e.day, e.h, e.m);
}

export type ArenaStage = "upcoming" | "checkin" | "contest" | "ended";

/** Where the event day stands: check-in opens 30 minutes before the start, and results follow the contest. */
export function arenaStage(e: ArenaEvent, now: Date, today: Date): ArenaStage {
  const start = arenaStart(e, today).getTime();
  const end = start + e.durationMin * 60_000;
  const t = now.getTime();
  return t < start - 30 * 60_000 ? "upcoming" : t < start ? "checkin" : t < end ? "contest" : "ended";
}

export const fmtClock = (d: Date) => d.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

export function fmtDay(e: ArenaEvent, today: Date) {
  const s = arenaStart(e, today);
  return s.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "short" });
}

/** The three moments of the day, as the organisers would announce them. */
export function arenaSchedule(e: ArenaEvent, today: Date, approved: boolean) {
  const start = arenaStart(e, today);
  const end = new Date(start.getTime() + e.durationMin * 60_000);
  return [
    { key: "checkin", at: new Date(start.getTime() - 30 * 60_000), title: "Check-in", tag: "On site", text: approved ? `Show your college ID and pass at ${e.venue}.` : "Venue and check-in details unlock when you are approved." },
    { key: "contest", at: start, title: "Contest starts", tag: "Contest", text: `${e.problems} coding problems, ${e.durationMin} minutes.` },
    { key: "results", at: new Date(end.getTime() + 15 * 60_000), title: "Results", tag: "Results", text: "Official standings announced at the venue and on this page." },
  ];
}

/** Each host's logo, as an image in /public/arena. Replace a file with the real logo and it shows up everywhere. */
export const HOST_LOGOS: Record<string, string> = {
  "Elysium Institute of Technology": "/arena/elysium.svg",
  "Lakeview Engineering College": "/arena/lakeview.svg",
  "Harbor City University": "/arena/harbor.svg",
  "Summit Institute": "/arena/summit.svg",
};
