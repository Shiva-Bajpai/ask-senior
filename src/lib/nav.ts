import {
  Award01Icon,
  AiBrain01Icon,
  BookOpen01Icon,
  Bookmark02Icon,
  ChampionIcon,
  CommandLineIcon,
  DoorIcon,
  Flag02Icon,
  Home01Icon,
  Mortarboard02Icon,
  Note01Icon,
  Notebook01Icon,
  PuzzleIcon,
  Quiz01Icon,
  Route01Icon,
  SourceCodeSquareIcon,
  TaskDaily01Icon,
  UserGroupIcon,
  UserMultiple02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";

const HomeSmileIcon: IconSvgElement = [
  ...Home01Icon,
  [
    "path",
    {
      d: "M9 15.5C9.85 16.17 10.885 16.5 12 16.5C13.115 16.5 14.15 16.17 15 15.5",
      stroke: "currentColor",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      strokeWidth: "1.5",
      key: "smile",
    },
  ],
];

export type NavPage = { label: string; href: string; description: string; icon?: IconSvgElement };

export type NavSection = NavPage & {
  landing: string;
  key: string;
  id: string;
  icon: IconSvgElement;
  badge?: { tone: "live" | "count"; text: string };
  children: NavPage[];
};

export const NAV: NavSection[] = [
  {
    id: "home",
    label: "Home",
    href: "/home",
    key: "h",
    landing: "/home",
    icon: HomeSmileIcon,
    description: "Today's plan, your streak and the one thing to do next.",
    children: [],
  },
  {
    id: "learn",
    label: "Learn",
    href: "/learn",
    key: "l",
    landing: "/learn/my",
    icon: BookOpen01Icon,
    description: "Courses, bootcamps and roadmaps, with Senior beside every chapter.",
    children: [
      { label: "My learning", href: "/learn/my", icon: Bookmark02Icon, description: "Everything you've started, in one place." },
      { label: "Bootcamps", href: "/learn/bootcamps", icon: Mortarboard02Icon, description: "Cohort-based tracks with mentors and placement prep." },
      { label: "Roadmaps", href: "/learn/roadmaps", icon: Route01Icon, description: "Step-by-step paths to a role, a company or a rating." },
      { label: "Notebook", href: "/learn/notebook", icon: Notebook01Icon, description: "Write your own notes. Sen reads along and quizzes you on them." },
    ],
  },
  {
    id: "practice",
    label: "Practice",
    href: "/practice",
    key: "p",
    landing: "/practice/problems",
    icon: SourceCodeSquareIcon,
    description: "Problems, sheets and quizzes tied to what you're learning.",
    children: [
      { label: "Problems", href: "/practice/problems", icon: PuzzleIcon, description: "Pattern-first problems with company tags." },
      { label: "Sheets", href: "/practice/sheets", icon: Note01Icon, description: "Curated lists for placements and contests." },
      { label: "Daily question", href: "/practice/daily", icon: TaskDaily01Icon, description: "One problem a day to keep the streak alive." },
      { label: "Quizzes", href: "/practice/quizzes", icon: Quiz01Icon, description: "Quick checks generated from your chapters." },
      { label: "AI interview", href: "/practice/ai-interview", icon: AiBrain01Icon, description: "A mock interview with Sen for your role, then a scorecard and a plan." },
      { label: "Playground", href: "/practice/playground", icon: CommandLineIcon, description: "A full compiler for C++, Java, Python and JavaScript." },
    ],
  },
  {
    id: "compete",
    label: "Compete",
    href: "/compete",
    key: "c",
    landing: "/compete/contests",
    icon: ChampionIcon,
    description: "Online rated contests, and offline ICPC Arena events near you.",
    badge: { tone: "live", text: "Live" },
    children: [
      { label: "Contests", href: "/compete/contests", icon: Flag02Icon, description: "Upcoming, live and virtual contests." },
      { label: "ICPC Arena", href: "/compete/icpc", icon: Award01Icon, description: "Offline coding events at colleges and clubs near you." },
    ],
  },
  {
    id: "community",
    label: "Community",
    href: "/community",
    key: "m",
    landing: "/community/rooms",
    icon: UserGroupIcon,
    description: "Study rooms, friends and cohorts built around what you're learning.",
    badge: { tone: "count", text: "3" },
    children: [
      { label: "Study rooms", href: "/community/rooms", icon: DoorIcon, description: "Learn alongside others, live." },
      { label: "Friends", href: "/community/friends", icon: UserMultiple02Icon, description: "Follow progress and challenge each other." },
    ],
  },
];

export const ACCOUNT_PAGES: (NavPage & { group?: string })[] = [
  { label: "Profile", href: "/me/profile", group: "Account", description: "How recruiters and friends see you." },
  { label: "Settings", href: "/me/settings", group: "Account", description: "Preferences, notifications and linked platforms." },
  { label: "Billing", href: "/me/billing", group: "Account", description: "Your plan, invoices and payment methods." },
  { label: "Help & feedback", href: "/help", description: "Guides, contact and issue reports." },
  { label: "Admin", href: "/admin", description: "Staff tools for content, cohorts and users." },
];

export function isActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export type ResolvedRoute = {
  section?: NavSection;
  title: string;
  description: string;
  crumbs: { label: string; href: string }[];
};

export function resolveRoute(pathname: string): ResolvedRoute {
  const section = NAV.find((s) => isActive(pathname, s.href));
  if (section) {
    const page = section.children.find((c) => c.href === pathname);
    return {
      section,
      title: page?.label ?? section.label,
      description: page?.description ?? section.description,
      crumbs: page
        ? [
            { label: section.label, href: section.landing },
            { label: page.label, href: page.href },
          ]
        : [{ label: section.label, href: section.landing }],
    };
  }
  const account = ACCOUNT_PAGES.find((p) => p.href === pathname);
  if (account) {
    return {
      title: account.label,
      description: account.description,
      crumbs: account.group
        ? [
            { label: account.group, href: "/me/profile" },
            { label: account.label, href: account.href },
          ]
        : [{ label: account.label, href: account.href }],
    };
  }
  return { title: "Ask Senior", description: "", crumbs: [] };
}
