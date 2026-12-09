"use client";

import { useIsNew } from "./home-state";
import { currentUser } from "./user";

type Day = { day: string; state: "done" | "frozen" | "today" | "none" };

/** A brand-new learner has no streak, no XP and an empty week. */
const NEW_WEEK: Day[] = [
  ...["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day): Day => ({ day, state: "none" })),
  { day: "Today", state: "today" },
];

export function useUser() {
  const isNew = useIsNew();
  if (!isNew) return { ...currentUser, week: currentUser.week as Day[], isNew };
  return { ...currentUser, streak: 0, bestStreak: 0, freezes: 0, xp: 0, minutesToKeepStreak: 10, week: NEW_WEEK, isNew };
}
