export type Person = { id: string; name: string; handle: string; initials: string; hue: number };

export const people: Record<string, Person> = {
  you: { id: "you", name: "Shiva Bajpai", handle: "shivabajpai", initials: "SB", hue: 230 },
  aarav: { id: "aarav", name: "Aarav Mehta", handle: "aaravm", initials: "AM", hue: 160 },
  isha: { id: "isha", name: "Isha Rao", handle: "ishar", initials: "IR", hue: 300 },
  kabir: { id: "kabir", name: "Kabir Singh", handle: "kabirs", initials: "KS", hue: 45 },
  meera: { id: "meera", name: "Meera Nair", handle: "meeran", initials: "MN", hue: 20 },
  rohan: { id: "rohan", name: "Rohan Das", handle: "rohand", initials: "RD", hue: 230 },
  tanvi: { id: "tanvi", name: "Tanvi Joshi", handle: "tanvij", initials: "TJ", hue: 200 },
  dev: { id: "dev", name: "Dev Patel", handle: "devp", initials: "DP", hue: 120 },
  sana: { id: "sana", name: "Sana Khan", handle: "sanak", initials: "SK", hue: 340 },
  vihaan: { id: "vihaan", name: "Vihaan Gupta", handle: "vihaang", initials: "VG", hue: 80 },
  nisha: { id: "nisha", name: "Nisha Verma", handle: "nishav", initials: "NV", hue: 270 },
};

export type Visibility = "Public" | "Friends" | "Invite only";
import type { RoomArtKind } from "./art";

export type RoomStatus = "live" | "scheduled";

export type Room = {
  id: string;
  name: string;
  topic: string;
  /** The same topics as a list, when the host typed several separated by commas. */
  topics?: string[];
  track: string;
  hue: number;
  art: RoomArtKind;
  status: RoomStatus;
  starts?: string;
  members: string[];
  online: number;
  capacity: number;
  host: string;
  visibility: Visibility;
  focus: string;
  mine?: boolean;
  /** Anyone the host made an admin. The host is always an admin. */
  admins?: string[];
  /** Friends the host has invited. They show as "Invited" until they join. */
  invited?: string[];
  /** Secret part of the invite link. Needed to enter an invite-only room. */
  inviteCode?: string;
  settings?: Partial<RoomSettings>;
  /** The host's own session goals, saved so they survive a refresh. */
  goals?: { id: number; text: string; done: boolean }[];
};

/** Who may do something in a room. The host always can. */
export type Control = "host" | "admins" | "everyone";

export type RoomSettings = {
  focusMin: number;
  breakMin: number;
  longBreakMin: number;
  /** Focus blocks before the long break. */
  rounds: number;
  timerControl: Control;
  resourceControl: Control;
};

export const DEFAULT_SETTINGS: RoomSettings = { focusMin: 50, breakMin: 10, longBreakMin: 20, rounds: 4, timerControl: "admins", resourceControl: "admins" };

export const settingsOf = (r: Room): RoomSettings => ({ ...DEFAULT_SETTINGS, ...r.settings });

export const rhythmLabel = (s: RoomSettings) => `${s.focusMin} min focus, ${s.breakMin} min break`;

export const RHYTHMS = [
  { id: "pomodoro", label: "Pomodoro", sub: "25 focus, 5 break", focusMin: 25, breakMin: 5, longBreakMin: 15 },
  { id: "deep", label: "Deep work", sub: "50 focus, 10 break", focusMin: 50, breakMin: 10, longBreakMin: 20 },
  { id: "marathon", label: "Marathon", sub: "90 focus, 15 break", focusMin: 90, breakMin: 15, longBreakMin: 30 },
] as const;

export type Role = "host" | "admin" | "member";

export function roleOf(r: Room, id: string): Role {
  if (r.host === id) return "host";
  return r.admins?.includes(id) ? "admin" : "member";
}

/** Whether `id` passes a Control rule: host always, admins when allowed, everyone when open. */
export function allowed(r: Room, id: string, rule: Control) {
  const role = roleOf(r, id);
  return role === "host" || (rule === "admins" && role === "admin") || rule === "everyone";
}

/** Invite code for rooms that were not created here, so every room has a stable link. */
export const codeOf = (r: Room) => r.inviteCode ?? r.id.replace(/[^a-z0-9]/gi, "").slice(0, 6).toUpperCase().padEnd(6, "X");

export const inviteLink = (r: Room, origin: string) => `${origin}/community/rooms/${r.id}?invite=${codeOf(r)}`;

export const ROOMS: Room[] = [
  { id: "night-owls", name: "Night Owls", topic: "Graphs, Ch. 7", track: "DSA", hue: 265, art: "night", status: "live", members: ["aarav", "isha", "kabir", "meera", "rohan"], online: 6, capacity: 12, host: "aarav", visibility: "Public", focus: "50 min focus, 10 min break", mine: true },
  { id: "dp-bootcamp", name: "DP from scratch", topic: "Memoisation on grids", track: "DSA", hue: 200, art: "grid", status: "live", members: ["tanvi", "dev", "sana", "vihaan"], online: 9, capacity: 15, host: "tanvi", visibility: "Public", focus: "Solve together, explain after", },
  { id: "cf-div2", name: "Div. 2 upsolving", topic: "Codeforces Round 984", track: "Contests", hue: 25, art: "flag", status: "live", members: ["kabir", "nisha", "rohan"], online: 5, capacity: 10, host: "nisha", visibility: "Public", focus: "Upsolve in silence, discuss at :45" },
  { id: "placement-hr", name: "Placement mock panel", topic: "Behavioural + system design", track: "Placements", hue: 150, art: "panel", status: "scheduled", starts: "Today, 8:30 PM", members: ["meera", "dev"], online: 0, capacity: 8, host: "meera", visibility: "Friends", focus: "Rotating interviewer, 20 min each" },
  { id: "os-sem", name: "OS semester prep", topic: "Scheduling and deadlocks", track: "Semester", hue: 85, art: "book", status: "scheduled", starts: "Tomorrow, 6:00 PM", members: ["sana", "vihaan", "isha"], online: 0, capacity: 20, host: "sana", visibility: "Public", focus: "Past papers, then doubts" },
  { id: "morning-run", name: "5 AM club", topic: "One problem before breakfast", track: "DSA", hue: 45, art: "sunrise", status: "scheduled", starts: "Thu, 5:00 AM", members: ["aarav", "tanvi"], online: 0, capacity: 6, host: "aarav", visibility: "Invite only", focus: "Camera off, 45 minutes", mine: true },
];

export const TRACKS = ["DSA", "Contests", "Placements", "Semester"] as const;

export const roomStats = {
  hours: 14.5,
  lastWeek: 12,
  days: [
    { d: "M", h: 1.5 },
    { d: "T", h: 2 },
    { d: "W", h: 0.5 },
    { d: "T", h: 3 },
    { d: "F", h: 2.5 },
    { d: "S", h: 3.5 },
    { d: "Today", h: 1.5 },
  ],
  sessions: 9,
  partners: 11,
  longest: "2h 10m",
};

export type Friend = {
  id: string;
  presence: "studying" | "online" | "offline";
  where?: string;
  last?: string;
  streak: number;
  minutes: number;
  solved: number;
};

export const FRIENDS: Friend[] = [
  { id: "aarav", presence: "studying", where: "Night Owls · Graphs, Ch. 7", streak: 34, minutes: 410, solved: 31 },
  { id: "isha", presence: "studying", where: "Night Owls · Graphs, Ch. 7", streak: 30, minutes: 385, solved: 24 },
  { id: "kabir", presence: "online", last: "Active now", streak: 19, minutes: 290, solved: 22 },
  { id: "meera", presence: "online", last: "Active now", streak: 8, minutes: 205, solved: 15 },
  { id: "rohan", presence: "offline", last: "2h ago", streak: 5, minutes: 150, solved: 12 },
  { id: "tanvi", presence: "offline", last: "Yesterday", streak: 0, minutes: 95, solved: 6 },
];

export const REQUESTS = [
  { id: "dev", mutual: 3, via: "Same college" },
  { id: "sana", mutual: 5, via: "Same bootcamp" },
];

export const SUGGESTED = [
  { id: "vihaan", mutual: 4, via: "In 2 of your rooms" },
  { id: "nisha", mutual: 2, via: "Same college" },
];

export const FEED = [
  { id: "aarav", text: "solved Trapping Rain Water", when: "12m" },
  { id: "isha", text: "reached a 30 day streak", when: "1h" },
  { id: "kabir", text: "finished Graphs, Ch. 7", when: "3h" },
  { id: "meera", text: "joined Placement mock panel", when: "5h" },
];
