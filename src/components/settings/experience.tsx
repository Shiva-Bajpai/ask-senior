"use client";

import { ArrowRight01Icon, Coffee01Icon, Rocket01Icon, Tick02Icon, TrophyIcon, Fire02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useHomeState, type HomeState } from "@/lib/home-state";
import { away, newUser } from "../home/data";
import { SenOrb } from "../learn2/sen-orb";
import { Icon } from "../ui";
import { Section, btnPrimary, btnSecondary } from "./controls";

export type Stage = {
  id: HomeState;
  name: string;
  when: string;
  line: string;
  icon: IconSvgElement;
  trigger: string;
  sees: string[];
  sen: string;
  front: string;
  success: string;
  cta: { label: string; href: string };
  next: { to: HomeState; when: string }[];
};

export const STAGES: Stage[] = [
  {
    id: "new",
    name: "New",
    when: "Day 0 to 3",
    line: "Just signed up. Nothing to lose yet.",
    icon: Rocket01Icon,
    trigger: "Signed up, met Sen and picked a goal. No session finished yet.",
    sees: [
      `A welcome from Sen with an ${newUser.weeks}-week plan already built from their goal`,
      `One small first step: a ${newUser.firstMinutes}-minute lesson, not a wall of courses`,
      "A short Get set up checklist: college, profile, first lesson",
      "Contests and what's new in the side rail, kept quiet and out of the way",
    ],
    sen: "Warm and brief. Explains one idea at a time, never shows a leaderboard on day one, and always names the single next step.",
    front: "Home and Learn",
    success: "Finishes the first lesson in the first session",
    cta: { label: "Start the first lesson", href: "/learn/bootcamps" },
    next: [{ to: "active", when: "Finishes the first lesson" }],
  },
  {
    id: "active",
    name: "Active",
    when: "Week 1 onward",
    line: "Studying most days. Sen knows their weak spots.",
    icon: Fire02Icon,
    trigger: "Studied in the last two days and is working through the plan.",
    sees: [
      "The week at a glance: concepts started, mastery, solid concepts, sessions",
      "Today with Sen: a three-step plan of recall, learn and apply",
      "A knowledge map that lights up as they learn",
      "Upcoming contests and rooms, one tap away",
    ],
    sen: "A senior who remembers. Quizzes what is getting rusty before it fades, and gives a hint before an answer.",
    front: "Learn, Practice and Compete",
    success: "One session a day with the streak intact",
    cta: { label: "Start today's session", href: "/learn/bootcamps" },
    next: [
      { to: "done", when: "Hits today's goal" },
      { to: "away", when: "Misses three days in a row" },
    ],
  },
  {
    id: "done",
    name: "Done for today",
    when: "Goal reached",
    line: "Did the work. Let them leave happy.",
    icon: TrophyIcon,
    trigger: "Today's goal is reached, so the plan is complete for the day.",
    sees: [
      "A clear \"you're done for today\" with what they got through",
      "An optional bonus: a daily question or a quick revision",
      "A peek at tomorrow, so stopping feels finished, not abandoned",
      "Streak safe, with no pressure to keep going",
    ],
    sen: "Celebrates, then lets go. Anything more is framed as a bonus, never as a debt.",
    front: "Home, with Practice as the bonus",
    success: "Comes back tomorrow",
    cta: { label: "Take a bonus question", href: "/practice" },
    next: [{ to: "active", when: "A new day begins" }],
  },
  {
    id: "away",
    name: "Away",
    when: `${away.daysAway} days quiet`,
    line: "Life happened. Make coming back easy.",
    icon: Coffee01Icon,
    trigger: "No session for three or more days. The plan is paused where they left it.",
    sees: [
      "\"Welcome back\" with no guilt about the missed days",
      `A ${away.goalMinutes}-minute warm-up in place of the full plan`,
      "What changed while they were gone: new contests, new modules",
      "A streak freeze applied automatically if they have one",
    ],
    sen: "Gentle. Never frames the gap as failure and offers the smallest possible step back in.",
    front: "Home only. Everything else stays calm.",
    success: "Back in a session within one visit",
    cta: { label: `Start the ${away.goalMinutes}-minute warm-up`, href: "/learn/bootcamps" },
    next: [{ to: "active", when: "Finishes the warm-up" }],
  },
];

const BY_ID = Object.fromEntries(STAGES.map((s) => [s.id, s])) as Record<HomeState, Stage>;

const BEFORE = [
  { label: "Sign up", href: "/signup" },
  { label: "Verify email", href: "/verify-email" },
  { label: "Meet Sen", href: "/meet-sen" },
];

export function ExperienceSection() {
  const { state, setState } = useHomeState();
  const cur = BY_ID[state];

  return (
    <Section
      title="Platform view"
      description="Every learner meets a different platform depending on where they are. Pick a stage to see Home and Sen as that learner would. Your real progress is not touched."
    >
      <div>
        <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Before they land</p>
        <ol className="flex flex-wrap items-center gap-2">
          {BEFORE.map((b, i) => (
            <li key={b.label} className="flex items-center gap-2">
              <Link href={b.href} className="inline-flex h-8 items-center gap-2 rounded-lg bg-subtle px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                <span className="tabular-nums text-fg-subtle">{i + 1}</span> {b.label}
              </Link>
              <Icon icon={ArrowRight01Icon} size={14} className="text-fg-subtle" />
            </li>
          ))}
          <li className="text-[13px] text-fg-subtle">then they land on Home as <b className="font-medium text-fg">New</b></li>
        </ol>
      </div>

      <div>
        <p className="mb-2.5 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Viewing as</p>
        <div role="radiogroup" aria-label="Preview the platform as" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {STAGES.map((s) => {
            const on = s.id === state;
            return (
              <button
                key={s.id}
                type="button"
                role="radio"
                aria-checked={on}
                onClick={() => setState(s.id)}
                className={cn("flex flex-col rounded-2xl border p-4 text-left transition-colors", on ? "border-accent bg-accent-soft/40" : "border-line bg-panel hover:border-line-strong")}
              >
                <span className="flex items-center justify-between">
                  <span className={cn("grid size-9 place-items-center rounded-xl", on ? "bg-accent text-on-accent" : "bg-subtle text-fg-muted")}>
                    <Icon icon={s.icon} size={18} />
                  </span>
                  {on && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-accent-soft px-2 py-0.5 text-[11.5px] font-semibold text-accent-fg">
                      <Icon icon={Tick02Icon} size={11} strokeWidth={3} /> Viewing
                    </span>
                  )}
                </span>
                <span className="mt-3 text-[15px] font-semibold tracking-[-0.015em] text-fg">{s.name}</span>
                <span className="text-[12px] text-fg-subtle">{s.when}</span>
                <span className="mt-1.5 text-[13px] leading-snug text-fg-muted">{s.line}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">{cur.name} learner</p>
            <p className="mt-1 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted">{cur.trigger}</p>
          </div>
          <Link href="/home" className={btnPrimary}>
            Open Home as {cur.name.toLowerCase()} <Icon icon={ArrowRight01Icon} size={15} />
          </Link>
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
          <div>
            <h3 className="text-[13px] font-semibold text-fg">What they see on Home</h3>
            <ul className="mt-3 flex flex-col gap-2.5">
              {cur.sees.map((t) => (
                <li key={t} className="flex gap-2.5 text-[13.5px] leading-snug text-fg-muted">
                  <span className="mt-0.5 grid size-4 shrink-0 place-items-center rounded-full bg-accent-soft text-accent-fg">
                    <Icon icon={Tick02Icon} size={10} strokeWidth={3.2} />
                  </span>
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-4">
            <div className="rounded-2xl bg-subtle p-4">
              <div className="flex items-center gap-2.5">
                <SenOrb size={28} />
                <h3 className="text-[13px] font-semibold text-fg">How Sen behaves</h3>
              </div>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-fg-muted">{cur.sen}</p>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-[13px]">
              <div>
                <dt className="text-fg-subtle">Front and centre</dt>
                <dd className="mt-0.5 font-medium text-fg">{cur.front}</dd>
              </div>
              <div>
                <dt className="text-fg-subtle">Success looks like</dt>
                <dd className="mt-0.5 font-medium text-fg">{cur.success}</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl bg-subtle px-4 py-3">
          <span className="text-[13px] font-medium text-fg">What moves them on</span>
          {cur.next.map((n) => (
            <button key={n.to + n.when} type="button" onClick={() => setState(n.to)} className="inline-flex h-8 items-center gap-2 rounded-lg bg-panel px-3 text-[13px] text-fg-muted transition-colors hover:text-fg">
              {n.when} <Icon icon={ArrowRight01Icon} size={13} className="text-fg-subtle" /> <b className="font-semibold text-fg">{BY_ID[n.to].name}</b>
            </button>
          ))}
          <Link href={cur.cta.href} className={cn(btnSecondary, "ml-auto h-8")}>
            {cur.cta.label}
          </Link>
        </div>
      </div>

      {state !== "active" && (
        <p className="text-[13px] text-fg-subtle">
          You are previewing a different learner.{" "}
          <button type="button" onClick={() => setState("active")} className="font-medium text-accent-fg hover:underline">Switch back to Active</button>
        </p>
      )}
    </Section>
  );
}
