import { Briefcase01Icon, Mortarboard01Icon, Rocket01Icon, TrophyIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

export type Option = { id: string; title: string; hint: string; icon: IconSvgElement };

export const BRANCHES = ["CSE", "IT", "ECE", "EEE", "Mech", "Civil", "Other"] as const;
export const YEARS = ["1st", "2nd", "3rd", "4th", "Graduated"] as const;

export const GOALS: Option[] = [
  { id: "placements", title: "Crack placements", hint: "Campus and off-campus interviews", icon: Briefcase01Icon },
  { id: "scratch", title: "Learn from scratch", hint: "Build strong foundations", icon: Mortarboard01Icon },
  { id: "compete", title: "Compete in contests", hint: "Get faster, climb ratings", icon: TrophyIcon },
  { id: "level-up", title: "Level up my skills", hint: "Go deeper, ship more", icon: Rocket01Icon },
];

export const TOPICS = [
  "Data structures & algorithms",
  "Web development",
  "System design",
  "Python",
  "AI & machine learning",
  "Databases",
  "Competitive programming",
  "Mobile apps",
  "DevOps & cloud",
] as const;

export const MAX_TOPICS = 3;

export const PACES = [
  { id: "light", minutes: 15, title: "Light", hint: "A quick daily habit" },
  { id: "steady", minutes: 30, title: "Steady", hint: "Real weekly progress" },
  { id: "intense", minutes: 60, title: "Intense", hint: "The fast track" },
];

export const STEPS = [
  { title: "A bit about you", sub: "Your branch and year help Sen pick the right starting point." },
  { title: "What's your goal?", sub: "Sen will shape your plan around it." },
  { title: "What do you want to learn?", sub: "Pick up to three. You can change these anytime." },
  { title: "Set your daily target", sub: "Consistency beats intensity. You can adjust this later." },
] as const;

// Placeholder lookup. Once the backend exists, the institute comes from the account created via the institute's email domain.
export const INSTITUTES: Record<string, string> = {
  "lit.edu.in": "Lakshmi Institute of Technology",
};
export const SAMPLE_EMAIL = "you@lit.edu.in";

export function instituteFor(email: string) {
  const domain = email.split("@")[1]?.toLowerCase() ?? "";
  const name = INSTITUTES[domain] ?? domain;
  const initials = name
    .split(/[\s.-]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
  return { name, domain, initials };
}
