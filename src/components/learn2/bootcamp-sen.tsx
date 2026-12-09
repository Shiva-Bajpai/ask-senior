"use client";

import { ArrowRight01Icon, Clock01Icon, LockIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { ALL_LESSONS, MODULES } from "@/lib/learn/dsa";
import { conceptForLesson } from "@/lib/learn2/graph";
import { nextLesson } from "@/lib/learn2/roadmap";
import { shakyConcepts, useL2 } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { Icon } from "../ui";
import { BrainGraph, GraphLegend } from "./brain-graph";
import { SenOrb } from "./sen-orb";
import "./learn2.css";

const ORDER = ALL_LESSONS.map((l) => l.slug);

/** Today's session, planned by Sen: recall, learn, apply. */
export function SenToday() {
  const state = useL2();
  const upNext = nextLesson(state.done, state.mastery, ORDER);
  const lesson = ALL_LESSONS.find((l) => l.slug === upNext);
  const shaky = shakyConcepts(state.mastery, 1)[0];
  if (!lesson) {
    const review = shaky?.lesson;
    return (
      <section aria-label="Today with Sen" className="rounded-3xl border border-line bg-panel p-5 sm:p-6">
        <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-accent-fg">Today with Sen</p>
        <div className="mt-3 flex items-start gap-4">
          <SenOrb size={44} state="cheer" />
          <div className="min-w-0">
            <h2 className="text-[19px] font-semibold tracking-[-0.025em]">You&apos;ve cleared every released lesson</h2>
            <p className="mt-1 text-[14px] leading-relaxed text-fg-muted">
              Nothing new until your college opens the next module.{" "}
              {shaky ? <>In the meantime, {shaky.label} is the one getting rusty. A quick recall keeps it from fading.</> : <>In the meantime, a short recall keeps what you learned sharp.</>}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {review ? (
            <Link href={`/learn/session/${review}`} className="btn-tactile group inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[14.5px] font-semibold">
              Recall {shaky?.label}
              <Icon icon={ArrowRight01Icon} size={16} className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          ) : null}
          <Link href="/learn/roadmaps" className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
            Course map
          </Link>
          <Link href="/learn/notebook" className="inline-flex h-11 items-center rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
            Open notebook
          </Link>
        </div>
      </section>
    );
  }

  const steps = [
    { t: shaky ? `Recall: ${shaky.label}` : "Warm-up recall", d: "3 min", sub: shaky ? "It's getting rusty, so I'll quiz you before it fades." : "Two quick questions to wake things up." },
    { t: `Learn: ${lesson.title}`, d: `${lesson.mins} min`, sub: lesson.summary },
    { t: lesson.practice ? `Apply: ${lesson.practice.title}` : "Check yourself", d: lesson.practice ? "15 min" : "3 min", sub: lesson.practice ? "A real problem, with hints that don't spoil it." : "Three questions on what you just learned." },
  ];

  return (
    <section aria-label="Today with Sen" className="rounded-3xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-accent-fg">Today with Sen</p>
          <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.025em]">{lesson.title}</h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-3 py-1 text-[12.5px] font-medium text-fg-muted">
          <Icon icon={Clock01Icon} size={13} /> about {state.profile?.minutes ?? 40} min
        </span>
      </div>
      <ol className="mt-4 flex flex-col">
        {steps.map((s, i) => (
          <li key={s.t} className="relative flex gap-3.5 pb-4 last:pb-0">
            {i < steps.length - 1 && <span aria-hidden="true" className="absolute left-[13px] top-7 h-[calc(100%-20px)] w-px bg-line-strong" />}
            <span className="relative grid size-7 shrink-0 place-items-center rounded-full border border-line-strong bg-panel text-[12px] font-semibold tabular-nums text-fg-muted">{i + 1}</span>
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-3 text-[14.5px] font-medium text-fg">
                <span className="truncate">{s.t}</span>
                <span className="shrink-0 text-[12.5px] font-normal tabular-nums text-fg-subtle">{s.d}</span>
              </p>
              <p className="mt-0.5 text-[13px] leading-snug text-fg-muted">{s.sub}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={`/learn/session/${lesson.slug}`} className="btn-tactile group mt-5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl text-[15px] font-semibold">
        Start session with Sen
        <Icon icon={ArrowRight01Icon} size={17} className="transition-transform group-hover:translate-x-0.5" />
      </Link>
    </section>
  );
}

/** The whole course as a concept map next to its modules; Sen marks the lesson to take next. */
export function SenCoursePath() {
  const state = useL2();
  const rec = nextLesson(state.done, state.mastery, ORDER);

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
      <section aria-label="Course concept map" className="min-w-0 rounded-3xl border border-line bg-panel p-4 sm:p-5 lg:sticky lg:top-6 lg:self-start">
        <div className="flex items-center justify-between gap-3 px-1">
          <h2 className="text-[14px] font-semibold">Everything this course covers</h2>
          <GraphLegend className="max-sm:hidden" />
        </div>
        <BrainGraph mastery={state.mastery} labels="all" initials={currentUser.initials} className="mt-2" title="The course as a concept map" zoomable />
        <p className="mt-2 flex items-center gap-2 px-1 text-[12.5px] text-fg-subtle">
          <SenOrb size={14} /> Lit nodes are what you already hold. The rest is what Sen will route you through.
        </p>
      </section>

      <ol className="flex min-w-0 flex-col gap-3">
        {MODULES.map((m) => (
          <li key={m.n} className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[12px] font-medium text-fg-subtle">
                  Module {m.n} · Week {m.week}
                </p>
                <h3 className="text-[15.5px] font-semibold tracking-[-0.015em]">{m.title}</h3>
              </div>
              {!m.open && (
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[12px] text-fg-muted">
                  <Icon icon={LockIcon} size={12} /> {m.opens}
                </span>
              )}
            </div>
            {m.open ? (
              <ul className="mt-3 flex flex-col gap-1">
                {m.lessons.map((l) => {
                  const done = state.done.includes(l.slug);
                  const concept = conceptForLesson(l.slug);
                  const mastery = Math.round((state.mastery[concept ?? ""] ?? 0) * 100);
                  const recd = l.slug === rec;
                  return (
                    <li key={l.slug}>
                      <Link href={`/learn/session/${l.slug}`} className={cn("group flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-hover", recd && "bg-accent-soft/60")}>
                        <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", done ? "border-transparent bg-origin-border ai-gradient-bg text-white" : recd ? "border-accent" : "border-line-strong")}>
                          {done ? <Icon icon={Tick02Icon} size={11} strokeWidth={3.2} /> : recd ? <span className="size-1.5 rounded-full bg-accent" /> : null}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-[14px] font-medium text-fg">{l.title}</span>
                          <span className="block truncate text-[12.5px] text-fg-subtle">{recd ? "Sen recommends this next" : `${l.mins} min`}</span>
                        </span>
                        {mastery > 0 && <span className="text-[12px] tabular-nums text-fg-subtle">{mastery}%</span>}
                        <Icon icon={ArrowRight01Icon} size={15} className="text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">
                {m.upcoming?.count} lessons: {m.upcoming?.topics.join(", ")}…
              </p>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
