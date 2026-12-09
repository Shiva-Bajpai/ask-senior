"use client";

import { AiBrain01Icon, ArrowRight01Icon, CodeIcon, Notification01Icon, PenTool01Icon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ALL_LESSONS, AUTHORED_LESSONS, COURSE, MODULES, TOTAL_LESSONS, nextLessonSlug } from "@/lib/learn/dsa";
import { learn, useLearn, type Pace } from "@/lib/learn/progress";
import { SenLive } from "../sen-live";
import { Icon } from "../ui";
import { CourseArt } from "./course-art";

export function BootcampsView() {
  const state = useLearn();
  const router = useRouter();
  const [setup, setSetup] = useState(false);
  const started = state.started;
  const doneCount = state.done.length;
  const pct = Math.round((doneCount / AUTHORED_LESSONS) * 100);
  const startAt = state.pace?.level === "strong" ? "arrays-in-memory" : undefined;
  const upNext = nextLessonSlug(state.done, startAt);
  const upNextLesson = ALL_LESSONS.find((l) => l.slug === upNext);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-3">
          <p className="text-[13px] font-medium text-fg-subtle">
            {COURSE.institute} · {COURSE.cohort}
          </p>
          <button
            type="button"
            onClick={() => learn.reset()}
            title="Clear all progress and start the bootcamp from scratch"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg"
          >
            <Icon icon={RefreshIcon} size={14} /> Reset
          </button>
        </div>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Bootcamps</h1>
        <p className="flex max-w-[64ch] items-start gap-2.5 text-[14.5px] leading-relaxed text-fg-muted">
          <span className="mt-0.5"><SenLive mood={started ? "focus" : "wave"} size={20} /></span>
          <span aria-live="polite">
            {started ? (
              <>
                You&apos;re in <b className="font-medium text-fg">week {COURSE.currentWeek} of {COURSE.weeks}</b>.{" "}
                {upNextLesson ? <>Your next step is “{upNextLesson.title}”, about {upNextLesson.mins} minutes.</> : <>You&apos;ve cleared everything released so far.</>}
              </>
            ) : (
              <>These programs were set up by your college, so there&apos;s nothing to buy or choose. Open one and I&apos;ll build a pace around you.</>
            )}
          </span>
        </p>
      </header>

      <section aria-label={COURSE.title} className="mt-6 overflow-hidden rounded-3xl border border-line bg-panel">
        <div className="grid lg:grid-cols-[minmax(0,1fr)_400px]">
          <div className="min-w-0 p-5 sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium">
              <span className="rounded-lg bg-subtle px-2.5 py-1 text-fg-muted">Assigned by your college</span>
              {!started && <span className="rounded-lg bg-accent px-2.5 py-1 text-on-accent">New</span>}
            </div>
            <h2 className="mt-3 text-[28px] font-semibold leading-[1.1] tracking-[-0.035em] text-fg sm:text-[32px]">{COURSE.title}</h2>
            <p className="mt-2 max-w-[58ch] text-[14.5px] leading-relaxed text-fg-muted">{COURSE.tagline} {COURSE.description}</p>

            <dl className="mt-4 grid max-w-[520px] grid-cols-3 gap-2.5">
              {[
                [`${COURSE.weeks}`, "weeks", "paced weekly"],
                [`${MODULES.length}`, "modules", `${TOTAL_LESSONS} lessons`],
                [`${COURSE.learners}`, "learners", "in your cohort"],
              ].map(([n, a, b]) => (
                <div key={a} className="rounded-2xl border border-line px-3.5 py-3">
                  <dt className="text-[22px] font-semibold leading-none tracking-[-0.03em] tabular-nums text-fg">
                    {n} <span className="text-[13px] font-medium tracking-normal text-fg-muted">{a}</span>
                  </dt>
                  <dd className="mt-1.5 text-[12px] text-fg-subtle">{b}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <Link href="/learn/roadmaps" className="inline-flex h-10 items-center rounded-xl border border-line px-4 text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                {started ? "Course map" : "Preview the syllabus"}
              </Link>
              {started ? (
                upNext && (
                  <Link href={`/learn/session/${upNext}`} className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-[background-color,transform] active:scale-[0.98] btn-primary">
                    {doneCount ? "Continue" : "Start lesson 1"} <Icon icon={ArrowRight01Icon} size={15} />
                  </Link>
                )
              ) : (
                <button type="button" onClick={() => setSetup(true)} className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-[background-color,transform] active:scale-[0.98] btn-primary">
                  Start bootcamp <Icon icon={ArrowRight01Icon} size={15} />
                </button>
              )}
            </div>
          </div>
          <div className="flex flex-col gap-5 p-5 pt-0 sm:p-7 sm:pt-0 lg:min-h-[340px] lg:pl-0 lg:pt-7">
            <div className="hidden flex-1 items-center justify-center text-fg lg:flex">
              <CourseArt className="w-full" />
            </div>
            <div className="lg:ml-auto lg:w-full lg:max-w-[320px]">
              {started && (
                <>
                  <div className="flex items-baseline justify-between text-[12.5px] text-fg-muted">
                    <span>{doneCount} of {AUTHORED_LESSONS} lessons</span>
                    <span className="font-semibold tabular-nums text-fg">{pct}%</span>
                  </div>
                  <div className="mt-2 flex gap-1" aria-hidden="true">
                    {ALL_LESSONS.map((l) => (
                      <span key={l.slug} className={cn("h-1.5 flex-1 rounded-full", state.done.includes(l.slug) ? "bg-accent" : "bg-accent/15")} />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>

      <UpcomingPrograms />

      {setup && (
        <SetupDialog
          onClose={() => setSetup(false)}
          onDone={(pace) => {
            learn.start(pace);
            setSetup(false);
            router.push(`/learn/session/${pace.level === "strong" ? "arrays-in-memory" : "growth-not-speed"}`);
          }}
        />
      )}
    </div>
  );
}

const LEVELS: { id: Pace["level"]; label: string; sub: string }[] = [
  { id: "new", label: "Brand new", sub: "Start from the very first idea" },
  { id: "some", label: "I know some of it", sub: "Basics are fine, patterns are fuzzy" },
  { id: "strong", label: "Fairly comfortable", sub: "Skip ahead to arrays and patterns" },
];
const MINS: Pace["minutes"][] = [20, 40, 60];
const GOALS: { id: Pace["goal"]; label: string }[] = [
  { id: "exams", label: "Semester exams" },
  { id: "placements", label: "Placements" },
  { id: "contests", label: "Contests" },
];

function SetupDialog({ onClose, onDone }: { onClose: () => void; onDone: (p: Pace) => void }) {
  const [level, setLevel] = useState<Pace["level"]>("new");
  const [minutes, setMinutes] = useState<Pace["minutes"]>(40);
  const [goal, setGoal] = useState<Pace["goal"]>("placements");
  const plan = Math.max(2, Math.ceil((ALL_LESSONS.reduce((s, l) => s + l.mins, 0) * 2.5) / minutes));
  const [react, setReact] = useState<{ state: "idle" | "celebrating" | "thinking"; say: string }>({ state: "idle", say: "Hi! I'm Sen. Let's plan this together." });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const poke = (state: "celebrating" | "thinking", say: string) => {
    setReact({ state, say });
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setReact((r) => ({ ...r, state: "idle" })), 1600);
  };

  return (
    <div className="fixed inset-0 z-[55] grid place-items-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim" />
      <div role="dialog" aria-modal="true" aria-labelledby="setup-title" className="relative max-h-full w-full max-w-[520px] animate-pop overflow-y-auto rounded-3xl border border-line bg-elevated p-6 shadow-pop">
        <div className="flex items-center gap-3">
          <SenLive mood={react.state === "celebrating" ? "excited" : "wave"} state={react.state} size={52} />
          <p key={react.say} className="animate-pop rounded-2xl rounded-bl-sm border border-line bg-subtle px-3 py-1.5 text-[13px] text-fg-muted" aria-live="polite">{react.say}</p>
        </div>
        <h2 id="setup-title" className="mt-3 text-[22px] font-semibold tracking-[-0.025em] text-fg">Let&apos;s set your pace</h2>
        <p className="mt-1 text-[14px] text-fg-muted">Three taps. You can change any of it later.</p>

        <Group label="Where are you with DSA?">
          {LEVELS.map((l) => (
            <Choice key={l.id} on={level === l.id} onClick={() => { setLevel(l.id); poke("thinking", l.id === "new" ? "Fresh start. My favourite kind." : l.id === "strong" ? "Nice, we'll skip ahead." : "Got it, we'll firm up the patterns."); }} className="w-full text-left">
              <span className="block text-[14px] font-medium text-fg">{l.label}</span>
              <span className="block text-[12.5px] text-fg-muted">{l.sub}</span>
            </Choice>
          ))}
        </Group>
        <Group label="Time per day" row>
          {MINS.map((m) => (
            <Choice key={m} on={minutes === m} onClick={() => { setMinutes(m); poke("celebrating", `${m} min a day adds up fast.`); }} className="flex-1 text-center text-[14px] font-medium text-fg">
              {m} min
            </Choice>
          ))}
        </Group>
        <Group label="What are you aiming for?" row>
          {GOALS.map((g) => (
            <Choice key={g.id} on={goal === g.id} onClick={() => { setGoal(g.id); poke("celebrating", `${g.label}, locked in!`); }} className="flex-1 text-center text-[13.5px] font-medium text-fg">
              {g.label}
            </Choice>
          ))}
        </Group>

        <p className="mt-5 rounded-xl bg-accent-soft/60 px-3.5 py-3 text-[13.5px] leading-relaxed text-fg-muted">
          <span className="font-medium text-fg">Your plan: </span>
          {level === "strong" ? "we start at Module 2, " : "we start at lesson 1, "}
          about {minutes} minutes a day. The two released modules take roughly {plan} days, so you&apos;ll be ready when Module 3 opens.
        </p>

        <div className="mt-5 flex gap-2">
          <button type="button" onClick={onClose} className="h-11 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Not now</button>
          <button type="button" onClick={() => onDone({ level, minutes, goal })} className="h-11 flex-1 rounded-xl bg-fg text-[14.5px] font-semibold text-panel transition-[opacity,transform] hover:opacity-90 active:scale-[0.99]">
            Begin lesson {level === "strong" ? "2.1" : "1.1"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Group({ label, children, row }: { label: string; children: React.ReactNode; row?: boolean }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">{label}</p>
      <div role="radiogroup" aria-label={label} className={cn("gap-2", row ? "flex" : "flex flex-col")}>{children}</div>
    </div>
  );
}

function Choice({ on, onClick, className, children }: { on: boolean; onClick: () => void; className?: string; children: React.ReactNode }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={on}
      onClick={onClick}
      className={cn("rounded-xl border px-3.5 py-2.5 transition-colors", on ? "border-accent bg-accent-soft/60" : "border-line hover:border-line-strong", className)}
    >
      {children}
    </button>
  );
}


const UPCOMING = [
  { id: "web", icon: CodeIcon, tint: "text-[#0a84e0]", title: "Web Development Bootcamp", meta: "12 weeks · 10 modules" },
  { id: "ml", icon: AiBrain01Icon, tint: "text-[#8b5cf6]", title: "Machine Learning Foundations", meta: "10 weeks · 8 modules" },
  { id: "ux", icon: PenTool01Icon, tint: "text-[#f97316]", title: "UI/UX Design Sprint", meta: "4 weeks · 5 modules" },
];

function UpcomingPrograms() {
  const [asked, setAsked] = useState<string[]>([]);
  const toggle = (id: string) => setAsked((a) => (a.includes(id) ? a.filter((x) => x !== id) : [...a, id]));

  return (
    <section aria-label="Coming from your college" className="mt-8">
      <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Coming from your college</h2>
      <p className="mt-0.5 text-[12.5px] text-fg-subtle">New programs show up here the moment your institute assigns them. These three are samples.</p>
      <div className="mt-3 flex flex-col gap-3">
        {UPCOMING.map((c) => {
          const on = asked.includes(c.id);
          return (
            <div key={c.id} className="flex items-center justify-between gap-4 rounded-2xl border border-dashed border-line-strong px-5 py-4">
              <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-subtle", c.tint)}>
                <Icon icon={c.icon} size={20} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[14px] font-medium text-fg">{c.title}</p>
                <p className="mt-0.5 text-[13px] text-fg-muted">Not assigned yet · {c.meta}</p>
              </div>
              <button
                type="button"
                onClick={() => toggle(c.id)}
                aria-pressed={on}
                className={cn(
                  "relative inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors",
                  on ? "noted-btn border-success/30 bg-success/10 text-success" : "notify-btn border-line text-fg hover:bg-hover",
                )}
              >
                {on ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} draw /> : <span className="bell inline-flex"><Icon icon={Notification01Icon} size={14} /></span>}
                {on ? "Noted" : "Notify me"}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
