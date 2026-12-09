"use client";

import {
  ArrowRight01Icon,
  BookOpen01Icon,
  Clock01Icon,
  PlayIcon,
  PuzzleIcon,
  SnowIcon,
  TaskDaily01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { currentUser } from "@/lib/user";
import { Flame } from "../flame";
import { useShell } from "../shell/shell-context";
import { ASSISTANT_NAME, Icon, SenMark } from "../ui";
import { away, finished, newUser, plan } from "./data";
import { HomeHeader, useDateLabel } from "./header";
import { RailCard } from "./sections";
import { WavingHand } from "./waving-hand";
import { TodayStatus } from "./today";

const first = currentUser.name.split(" ")[0];

const FIRST_DAY_ICONS: Record<string, IconSvgElement> = { learn: BookOpen01Icon, practice: PuzzleIcon, daily: TaskDaily01Icon };

const primaryButton =
  "inline-flex h-10 items-center gap-2 rounded-lg px-4 text-[13.5px] font-medium transition-colors btn-primary";
const secondaryButton =
  "inline-flex h-10 items-center gap-2 rounded-lg border border-line-strong bg-panel px-3.5 text-[13.5px] font-medium text-fg transition-colors hover:border-fg-subtle hover:bg-subtle";

function AskSenButton({ prompt, children }: { prompt: string; children: React.ReactNode }) {
  const { askSenior } = useShell();
  return (
    <button type="button" onClick={() => askSenior(prompt)} className={secondaryButton}>
      <SenMark size={16} />
      {children}
    </button>
  );
}

/* ---------- New user ---------- */

export function NewHome({ rail }: { rail: React.ReactNode }) {
  const dateLabel = useDateLabel();
  return (
    <>
      <HomeHeader
        eyebrow={dateLabel}
        title={
          <>
            Welcome, {first}
            <WavingHand />
          </>
        }
        mood="excited"
        sen={
          <>
            I&apos;ve built your <span className="font-medium text-fg">{newUser.weeks}-week plan</span> from your goal. It starts
            small: one {newUser.firstMinutes}-minute lesson on Arrays.
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          <WelcomeCard />
          <AskStarters />
        </div>
        <aside aria-label="Getting started" className="flex min-w-0 flex-col gap-4">
          <SetupChecklist />
          {rail}
        </aside>
      </div>
    </>
  );
}

function WelcomeCard() {
  const { path } = newUser;
  return (
    <section aria-labelledby="welcome-heading" className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="p-6 sm:p-7">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-accent-fg">Your plan</p>
        <h2 id="welcome-heading" className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-fg">
          {newUser.weeks} weeks to placement-ready
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2 text-[12.5px] text-fg-muted">
          {[`${newUser.minutesPerDay} min a day`, "Starts with Arrays", `Wraps up ${newUser.endsOn}`].map((t) => (
            <li key={t} className="rounded-md border border-line bg-subtle px-2 py-0.5">
              {t}
            </li>
          ))}
        </ul>

        <ol className="mt-8 grid grid-cols-5" aria-label="Your learning path">
          {path.map((p, i) => (
            <li key={p.name} className="relative flex flex-col items-center text-center">
              {i < path.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-[calc(50%+20px)] right-[calc(-50%+20px)] top-[15px]",
                    i === 0 ? "h-px bg-accent/60" : "border-t border-dashed border-line-strong",
                  )}
                />
              )}
              <span
                className={cn(
                  "relative grid size-[30px] place-items-center rounded-full text-[12px] font-semibold tabular-nums",
                  i === 0 ? "bg-accent text-on-accent" : "border border-dashed border-line-strong bg-panel text-fg-subtle",
                )}
              >
                {i === 0 ? <Icon icon={PlayIcon} size={12} strokeWidth={2.2} /> : i + 1}
              </span>
              <span className={cn("mt-2 text-[12.5px] font-medium", i === 0 ? "text-fg" : "text-fg-muted")}>{p.name}</span>
              <span className={cn("text-[11.5px]", i === 0 ? "font-medium text-accent-fg" : "text-fg-subtle")}>
                {i === 0 ? "Start here" : p.week}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="mx-3 rounded-xl bg-subtle/60 px-4 py-4 sm:mx-4 sm:px-5">
        <h3 className="text-[13.5px] font-semibold text-fg">
          Your first day <span className="font-normal text-fg-subtle">· about {newUser.minutesPerDay} minutes</span>
        </h3>
        <ol className="mt-3 grid gap-3 sm:grid-cols-3">
          {newUser.firstDay.map((d, i) => (
            <li key={d.id}>
              <Link
                href={d.href}
                className={cn(
                  "group flex h-full flex-col rounded-xl border bg-panel p-3.5 transition-colors",
                  i === 0 ? "border-accent/40 hover:border-accent" : "border-line hover:border-line-strong",
                )}
              >
                <span className="flex items-center justify-between">
                  <span className={cn("grid size-8 place-items-center rounded-lg", i === 0 ? "bg-accent-soft text-accent-fg" : "bg-subtle text-fg-muted")}>
                    <Icon icon={FIRST_DAY_ICONS[d.id]} size={16} />
                  </span>
                  <span className="inline-flex items-center gap-1 text-[12px] tabular-nums text-fg-subtle">
                    <Icon icon={Clock01Icon} size={12} />
                    {d.minutes}m
                  </span>
                </span>
                <span className="mt-3 flex items-center gap-2 text-[14px] font-medium text-fg">
                  {d.title}
                  {i === 0 && <span className="rounded-full bg-accent-soft px-2 py-px text-[10.5px] font-semibold text-accent-fg">Start here</span>}
                </span>
                <span className="mt-0.5 block text-[12.5px] text-fg-subtle">{d.meta}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-fg-subtle transition-colors group-hover:text-fg">
                  Step {i + 1} <Icon icon={ArrowRight01Icon} size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-2 px-6 py-5 sm:px-7">
        <Link href="/learn/bootcamps" className={primaryButton}>
          <Icon icon={PlayIcon} size={13} strokeWidth={2.2} />
          Start your first lesson · {newUser.firstMinutes} min
        </Link>
        <AskSenButton prompt="Can I change my plan?">Ask {ASSISTANT_NAME} about this plan</AskSenButton>
        <Link href="/learn/roadmaps" className="ml-auto text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg">
          Change plan
        </Link>
      </div>
    </section>
  );
}

const STARTERS = ["What is Big-O, in plain words?", "Explain arrays like I am new", "Plan my first week", "Quiz me to find my level"];

function AskStarters() {
  const { askSenior } = useShell();
  return (
    <section aria-labelledby="starters-heading" className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex items-start gap-3">
        <SenMark size={30} />
        <div className="min-w-0">
          <h2 id="starters-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Not sure where to start? Ask {ASSISTANT_NAME}.</h2>
          <p className="mt-0.5 text-[13px] leading-snug text-fg-muted">There are no silly questions here. Pick one, or type your own.</p>
        </div>
      </div>
      <ul className="mt-4 flex flex-wrap gap-2">
        {STARTERS.map((q) => (
          <li key={q}>
            <button
              type="button"
              onClick={() => askSenior(q)}
              className="inline-flex h-9 items-center rounded-full bg-subtle px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:bg-accent-soft hover:text-accent-fg"
            >
              {q}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function SetupChecklist() {
  const done = newUser.checklist.filter((c) => c.done).length;
  return (
    <RailCard title="Get set up" action={<span className="text-[12px] tabular-nums text-fg-subtle">{done} of {newUser.checklist.length}</span>}>
      <div className="mb-2 flex gap-1" aria-hidden="true">
        {newUser.checklist.map((c) => (
          <span key={c.id} className={cn("h-1 flex-1 rounded-full", c.done ? "bg-accent" : "bg-fg/10")} />
        ))}
      </div>
      <ul className="-mx-2 flex flex-col">
        {newUser.checklist.map((c) => (
          <li key={c.id}>
            <Link href={c.href} className="group flex items-center gap-3 rounded-lg px-2 py-2.5 transition-colors hover:bg-subtle">
              <span
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full",
                  c.done ? "bg-accent text-white" : "border-[1.5px] border-dashed border-line-strong",
                )}
              >
                {c.done && <Icon icon={Tick02Icon} size={11} strokeWidth={2.6} />}
              </span>
              <span className="min-w-0 flex-1">
                <span className={cn("block truncate text-[13px] font-medium", c.done ? "text-fg-subtle line-through decoration-line-strong" : "text-fg")}>
                  {c.label}
                </span>
                <span className="block truncate text-[12px] text-fg-subtle">{c.meta}</span>
              </span>
              {!c.done && <Icon icon={ArrowRight01Icon} size={14} className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5" />}
            </Link>
          </li>
        ))}
      </ul>
    </RailCard>
  );
}

/* ---------- Away 7+ days ---------- */

export function AwayHome({ rail }: { rail: React.ReactNode }) {
  const dateLabel = useDateLabel();
  return (
    <>
      <HomeHeader
        eyebrow={dateLabel}
        title={`Welcome back, ${first}`}
        mood="wave"
        status={<TodayStatus minutes={0} goalMinutes={away.goalMinutes} reached={false} label="Warm-up goal" />}
        sen={
          <>
            It&apos;s been {away.daysAway} days, and that&apos;s completely fine. Let&apos;s ease back in with{" "}
            <span className="font-medium text-fg">a 10-minute warm-up</span>. Your plan is paused right where you left it.
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <WarmupCard />
        <aside aria-label="While you were away" className="flex min-w-0 flex-col gap-4">
          {rail}
        </aside>
      </div>
    </>
  );
}

function WarmupCard() {
  return (
    <section aria-labelledby="warmup-heading" className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="p-6 sm:p-7">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-accent-fg">Easy restart</p>
        <h2 id="warmup-heading" className="mt-1.5 text-[24px] font-semibold leading-tight tracking-[-0.03em] text-fg">
          Let&apos;s ease back in. 10 minutes.
        </h2>
        <p className="mt-1.5 max-w-[52ch] text-[14px] leading-relaxed text-fg-muted">
          No catching up needed. Two small things, then you&apos;re back on track.
        </p>
        <ol className="mt-5 flex flex-col">
          {away.tasks.map((t, i) => (
            <li key={t.id} className={cn("flex items-center gap-3 py-3", i > 0 && "border-t border-line")}>
              <span className="grid size-[22px] shrink-0 place-items-center rounded-full border-[1.5px] border-line-strong text-[11px] font-semibold tabular-nums text-fg-subtle">
                {i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-medium text-fg">{t.title}</span>
                <span className="block truncate text-[12.5px] text-fg-subtle">{t.meta}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 text-[12px] tabular-nums text-fg-subtle">
                <Icon icon={Clock01Icon} size={12} />
                {t.minutes}m
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t border-line px-6 py-4 sm:px-7">
        <Link href="/practice/quizzes" className={primaryButton}>
          <Icon icon={PlayIcon} size={13} strokeWidth={2.2} />
          Start the 10-minute warm-up
        </Link>
        <AskSenButton prompt="Give me an easy warm-up">Ask {ASSISTANT_NAME}</AskSenButton>
      </div>
      <div className="flex items-start gap-3 border-t border-line bg-subtle/60 px-6 py-3.5 sm:px-7">
        <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-accent-soft text-accent-fg">
          <Icon icon={SnowIcon} size={15} />
        </span>
        <p className="text-[12.5px] leading-relaxed text-fg-muted">
          <span className="font-medium text-fg">Your streak freezes covered {away.freezesUsed} of the {away.daysAway} days.</span>{" "}
          You have {away.freezesLeft} left. Today starts a fresh run, and your best streak of {away.bestStreak} days stays safe.
        </p>
      </div>
    </section>
  );
}

/* ---------- Everything done ---------- */

export function DoneHome({ rail }: { rail: React.ReactNode }) {
  const dateLabel = useDateLabel();
  return (
    <>
      <HomeHeader
        eyebrow={dateLabel}
        title={`You're done for today, ${first}`}
        mood="happy"
        status={<TodayStatus minutes={30} goalMinutes={30} reached />}
        sen={
          <>
            <span className="font-medium text-fg">All four tasks done and your streak is at {finished.streak} days.</span> Anything
            more is a bonus. I&apos;ve lined up three options if you want to keep going.
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <CompleteCard />
        <aside aria-label="More for today" className="flex min-w-0 flex-col gap-4">
          {rail}
        </aside>
      </div>
    </>
  );
}

function CompleteCard() {
  const total = plan.reduce((s, t) => s + t.minutes, 0);
  return (
    <section aria-labelledby="complete-heading" className="rounded-2xl border border-line bg-panel">
      <div className="flex items-center gap-4 p-6 pb-4 sm:p-7 sm:pb-4">
        <span className="grid size-14 shrink-0 place-items-center rounded-full bg-success/12 text-success">
          <Icon icon={Tick02Icon} size={26} strokeWidth={2.4} />
        </span>
        <div className="min-w-0">
          <h2 id="complete-heading" className="text-[22px] font-semibold leading-tight tracking-[-0.03em] text-fg">
            Plan complete. Nice work.
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[13.5px] text-fg-muted">
            <span className="tabular-nums">
              {plan.length} of {plan.length} tasks · {total} minutes
            </span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1 font-medium tabular-nums text-fg">
              <Flame size={16} />
              {finished.streak}-day streak
            </span>
          </p>
        </div>
      </div>

      <ul className="mx-6 mb-5 grid gap-x-6 sm:mx-7 sm:grid-cols-2">
        {plan.map((t) => (
          <li key={t.id} className="flex items-center gap-2.5 border-t border-line py-2.5 text-[13px]">
            <span className="grid size-[18px] shrink-0 place-items-center rounded-full bg-accent text-white">
              <Icon icon={Tick02Icon} size={10} strokeWidth={3} />
            </span>
            <span className="min-w-0 flex-1 truncate text-fg-muted">{t.title}</span>
            <span className="text-[12px] tabular-nums text-fg-subtle">{t.minutes}m</span>
          </li>
        ))}
      </ul>

      <div className="border-t border-line p-6 sm:p-7">
        <h3 className="text-[13.5px] font-semibold text-fg">Keep going if you like</h3>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {finished.next.map((n) => (
            <li key={n.id}>
              <Link
                href={n.href}
                className="group flex h-full flex-col rounded-xl border border-line p-3.5 transition-colors hover:border-line-strong hover:bg-subtle"
              >
                <span className="text-[13.5px] font-medium text-fg">{n.title}</span>
                <span className="mt-0.5 flex-1 text-[12.5px] text-fg-subtle">{n.meta}</span>
                <span className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-medium text-fg-muted transition-colors group-hover:text-fg">
                  Start
                  <Icon icon={ArrowRight01Icon} size={13} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
