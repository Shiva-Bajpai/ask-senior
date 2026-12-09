"use client";

import {
  ArrowLeft01Icon,
  ArrowRight01Icon,
  BookOpen01Icon,
  CommandLineIcon,
  LockIcon,
  PlayCircleIcon,
  Route01Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { ALL_LESSONS, AUTHORED_LESSONS, COURSE, MODULES, lessonHref, nextLessonSlug, type LessonKind } from "@/lib/learn/dsa";
import { useLearn } from "@/lib/learn/progress";
import { Avatar, Icon, SenMark } from "../ui";
import { useShell } from "../shell/shell-context";

const KIND_ICON = { read: BookOpen01Icon, watch: PlayCircleIcon, practice: CommandLineIcon } satisfies Record<LessonKind, unknown>;
const KIND_LABEL = { read: "Read", watch: "Read + watch", practice: "Read + practice" };

export function CourseOverview() {
  const state = useLearn();
  const { askSenior } = useShell();
  const startAt = state.pace?.level === "strong" ? "arrays-in-memory" : undefined;
  const upNext = nextLessonSlug(state.done, startAt);
  const upNextLesson = ALL_LESSONS.find((l) => l.slug === upNext);
  const doneCount = state.done.length;
  const pct = Math.round((doneCount / AUTHORED_LESSONS) * 100);
  const currentModuleN = upNextLesson?.module.n ?? MODULES.filter((m) => m.open).length;
  const [openMods, setOpenMods] = useState<number[]>([currentModuleN]);
  const toggle = (n: number) => setOpenMods((o) => (o.includes(n) ? o.filter((x) => x !== n) : [...o, n]));

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href="/learn/bootcamps" className="inline-flex items-center gap-1 text-[13px] font-medium text-fg-muted transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={15} /> Bootcamps
      </Link>

      <header className="mt-3 flex flex-col gap-1">
        <p className="text-[13px] font-medium text-fg-subtle">Week {COURSE.currentWeek} of {COURSE.weeks} · {COURSE.cohort}</p>
        <h1 className="text-[30px] font-semibold leading-tight tracking-[-0.035em] text-fg">{COURSE.title}</h1>
        <p className="max-w-[60ch] text-[14.5px] text-fg-muted">{COURSE.tagline}</p>
      </header>

      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
        <ol aria-label="Course modules" className="relative flex flex-col gap-3">
          {MODULES.map((m) => {
            const done = m.lessons.filter((l) => state.done.includes(l.slug)).length;
            const complete = m.open && done === m.lessons.length;
            const isOpen = openMods.includes(m.n);
            const current = m.n === currentModuleN;
            return (
              <li key={m.n} className={cn("rounded-2xl border bg-panel transition-colors", current ? "border-accent/40 shadow-raised" : "border-line", !m.open && "bg-transparent")}>
                <button
                  type="button"
                  onClick={() => toggle(m.n)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-4 rounded-2xl px-4 py-4 text-left"
                >
                  <span
                    className={cn(
                      "grid size-10 shrink-0 place-items-center rounded-xl text-[15px] font-semibold tabular-nums",
                      complete ? "bg-success text-white" : current ? "bg-accent text-on-accent" : m.open ? "bg-subtle text-fg-muted" : "bg-subtle text-fg-subtle",
                    )}
                  >
                    {complete ? <Icon icon={Tick02Icon} size={18} strokeWidth={2.6} /> : m.open ? m.n : <Icon icon={LockIcon} size={16} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 text-[12px] text-fg-subtle">
                      <span>Week {m.week}</span>
                      <span aria-hidden="true">·</span>
                      <span className={current ? "font-medium text-accent-fg" : ""}>{current ? "You are here" : m.opens}</span>
                    </span>
                    <span className="mt-0.5 block text-[16.5px] font-semibold tracking-[-0.015em] text-fg">{m.title}</span>
                    <span className="block text-[13.5px] text-fg-muted">{m.blurb}</span>
                  </span>
                  {m.open && (
                    <span className="hidden shrink-0 text-right sm:block">
                      <span className="block text-[13px] font-semibold tabular-nums text-fg">{done}/{m.lessons.length}</span>
                      <span className="block text-[11.5px] text-fg-subtle">lessons</span>
                    </span>
                  )}
                  <Icon icon={ArrowRight01Icon} size={16} className={cn("shrink-0 text-fg-subtle transition-transform", isOpen && "rotate-90")} />
                </button>

                {isOpen && (
                  <div className="animate-fade border-t border-line px-2 pb-2 pt-1.5">
                    {m.open ? (
                      <ul>
                        {m.lessons.map((l, i) => {
                          const isDone = state.done.includes(l.slug);
                          const isNext = l.slug === upNext;
                          return (
                            <li key={l.slug}>
                              <Link
                                href={lessonHref(l.slug)}
                                className={cn("group flex items-center gap-3.5 rounded-xl px-2.5 py-3 transition-colors hover:bg-hover", isNext && "bg-accent-soft/50 hover:bg-accent-soft/70")}
                              >
                                <span
                                  className={cn(
                                    "grid size-7 shrink-0 place-items-center rounded-full border-2",
                                    isDone ? "border-success bg-success text-white" : isNext ? "border-accent" : "border-line-strong",
                                  )}
                                >
                                  {isDone ? <Icon icon={Tick02Icon} size={13} strokeWidth={3} /> : isNext && <span className="size-2 rounded-full bg-accent" />}
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="block text-[14.5px] font-medium text-fg">
                                    <span className="mr-1.5 tabular-nums text-fg-subtle">{m.n}.{i + 1}</span>
                                    {l.title}
                                  </span>
                                  <span className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-fg-subtle">
                                    <Icon icon={KIND_ICON[l.kind]} size={13} />
                                    {KIND_LABEL[l.kind]} · {l.mins} min · quiz
                                  </span>
                                </span>
                                {isNext && <span className="hidden rounded-full bg-accent px-2.5 py-1 text-[11.5px] font-semibold text-on-accent sm:inline">{doneCount ? "Up next" : "Start"}</span>}
                                {isDone && <span className="text-[12px] text-fg-subtle">{state.scores[l.slug] ?? 0}/{l.quiz.length}</span>}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    ) : (
                      <div className="px-2.5 py-3">
                        <p className="text-[13.5px] text-fg-muted">
                          <b className="font-medium text-fg">{m.upcoming?.count} lessons</b> are released by your institute. {m.opens}.
                        </p>
                        <ul className="mt-2.5 flex flex-wrap gap-1.5">
                          {m.upcoming?.topics.map((t) => (
                            <li key={t} className="rounded-full bg-subtle px-2.5 py-1 text-[12.5px] text-fg-muted">{t}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        <aside aria-label="Your progress" className="flex flex-col gap-4 lg:sticky lg:top-6">
          <section className="overflow-hidden rounded-2xl bg-[#0f172a] p-5 text-white">
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#38bdf8]">{doneCount ? "Up next" : "Start here"}</p>
            {upNextLesson ? (
              <>
                <p className="mt-2 text-[18px] font-semibold leading-snug tracking-[-0.02em]">{upNextLesson.title}</p>
                <p className="mt-1 text-[13px] text-white/60">Lesson {upNextLesson.module.n}.{upNextLesson.module.lessons.indexOf(upNextLesson as never) + 1 || ""} · {upNextLesson.mins} min</p>
                <Link href={lessonHref(upNextLesson.slug)} className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                  {doneCount ? "Continue" : "Start learning"} <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
              </>
            ) : (
              <>
                <p className="mt-2 text-[18px] font-semibold leading-snug tracking-[-0.02em]">You&apos;re caught up</p>
                <p className="mt-1 text-[13px] text-white/60">Module 3 opens Mon 16 Nov. Revise or duel a friend meanwhile.</p>
              </>
            )}
          </section>

          <section className="rounded-2xl border border-line bg-panel p-5">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[13px] font-semibold text-fg">Your progress</h2>
              <span className="text-[13px] font-semibold tabular-nums text-fg">{pct}%</span>
            </div>
            <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-hover">
              <div className="h-full rounded-full bg-accent transition-[width] duration-700" style={{ width: `${pct}%` }} />
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              {[
                ["Lessons", `${doneCount}/${AUTHORED_LESSONS}`],
                ["XP", `${state.xp}`],
                ["Duels", `${state.duels.wins}/${state.duels.played}`],
              ].map(([k, v]) => (
                <div key={k} className="rounded-lg bg-subtle py-2">
                  <dd className="text-[15px] font-semibold tabular-nums text-fg">{v}</dd>
                  <dt className="text-[11px] text-fg-subtle">{k}</dt>
                </div>
              ))}
            </dl>
          </section>

          <section className="rounded-2xl border border-line bg-panel p-5">
            <div className="flex items-center gap-3">
              <Avatar initials={COURSE.mentor.initials} size={36} />
              <p className="text-[13px] leading-tight">
                <span className="block font-semibold text-fg">{COURSE.mentor.name}</span>
                <span className="text-fg-subtle">Your mentor</span>
              </p>
            </div>
            <p className="mt-3 text-[13px] text-fg-muted"><b className="font-medium text-fg">{COURSE.live.when}</b><br />{COURSE.live.topic}</p>
          </section>

          <section className="rounded-2xl border border-line bg-panel p-5">
            <p className="flex items-center gap-2 text-[13px] font-semibold text-fg"><SenMark size={20} /> Ask Sen about this course</p>
            <div className="mt-3 flex flex-col gap-1.5">
              {["Plan my week for this bootcamp", "What will I be able to do after Module 2?"].map((p) => (
                <button key={p} type="button" onClick={() => askSenior(p)} className="rounded-lg border border-line px-3 py-2 text-left text-[13px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg">
                  {p}
                </button>
              ))}
            </div>
            <Link href="/learn/roadmaps" className="mt-3 flex items-center gap-2 text-[12.5px] font-medium text-accent-fg hover:underline">
              <Icon icon={Route01Icon} size={14} /> See where this leads on the roadmap
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
