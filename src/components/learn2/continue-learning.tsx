"use client";

import { ArrowRight01Icon, BookOpen01Icon, PlayIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { ALL_LESSONS, AUTHORED_LESSONS, COURSE, lessonHref, nextLessonSlug } from "@/lib/learn/dsa";
import { useLearn } from "@/lib/learn/progress";
import { nextLesson } from "@/lib/learn2/roadmap";
import { ago, resume, useResumable, type Snap } from "@/lib/learn2/resume";
import { useL2 } from "@/lib/learn2/store";
import { useUser } from "@/lib/use-user";
import { SenLive } from "../sen-live";
import { Icon, SenMark } from "../ui";

const ORDER = ALL_LESSONS.map((l) => l.slug);

const stepOf = (s: Snap) => Math.min(Math.max(s.progress, 1), s.total);

/** The first thing on My learning: pick up exactly where you stopped, with Sen or in the course. */
export function ContinueLearning() {
  const sessions = useResumable();
  const course = useLearn();
  const l2 = useL2();
  const [main, ...others] = sessions;
  const courseNext = course.done.length > 0 ? nextLessonSlug(course.done) : null;
  const courseNextLesson = ALL_LESSONS.find((l) => l.slug === courseNext);
  const first = nextLesson(l2.done, l2.mastery, ORDER);
  const name = useUser().name.split(" ")[0];
  // Sen reacts when you come near: a wave when idle, excited when you hover.
  const [near, setNear] = useState(false);

  if (!main && !courseNextLesson) {
    return (
      <section
        aria-label="Continue learning"
        onMouseEnter={() => setNear(true)}
        onMouseLeave={() => setNear(false)}
        className="mt-6 flex flex-col gap-4 rounded-2xl border border-line bg-panel p-5 sm:flex-row sm:items-center sm:gap-5 sm:p-6"
      >
        <SenLive size={64} mood={near ? "excited" : "wave"} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-fg">Hey {name}, nothing is waiting for you yet.</h2>
          <p className="mt-1 max-w-[56ch] text-[13.5px] leading-relaxed text-fg-muted">Start a lesson with me. If you close the tab, I&apos;ll keep your place here, answers and all, so you can pick up mid-thought.</p>
        </div>
        {first && (
          <Link href={`/learn/session/${first}`} className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-4 text-[14px] font-semibold btn-primary">
            <Icon icon={PlayIcon} size={14} /> Start your first lesson
          </Link>
        )}
      </section>
    );
  }

  return (
    <section aria-label="Continue where you left off" className="mt-6 flex flex-col gap-3">
      {main && (
        <div className="rounded-2xl border border-accent/30 bg-panel p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
            <div className="flex min-w-0 items-start gap-3.5">
              <SenLive size={44} mood="happy" />
              <div className="min-w-0">
                <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-accent-fg">Continue where you left off</p>
                <h2 className="mt-1 text-[20px] font-semibold leading-tight tracking-[-0.025em] text-fg">{main.title}</h2>
                <p className="mt-1 text-[13px] text-fg-subtle">
                  {main.module} · Step {stepOf(main)} of {main.total} · {ago(main.at)}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button type="button" onClick={() => resume.clear(main.slug)} className="h-10 rounded-xl px-3 text-[13px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
                Start over
              </button>
              <Link href={`/learn/session/${main.slug}`} className="inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold btn-primary">
                Continue with Sen <Icon icon={ArrowRight01Icon} size={15} />
              </Link>
            </div>
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-accent/15" role="progressbar" aria-valuemin={0} aria-valuemax={main.total} aria-valuenow={stepOf(main)} aria-label="Lesson progress">
            <div className="h-full rounded-full bg-accent" style={{ width: `${Math.max(4, (stepOf(main) / main.total) * 100)}%` }} />
          </div>
        </div>
      )}

      {(others.length > 0 || courseNextLesson) && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {others.slice(0, 2).map((s) => (
            <li key={s.slug}>
              <Link href={`/learn/session/${s.slug}`} className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-line-strong">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-subtle text-fg-muted">
                  <SenMark size={18} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-fg">{s.title}</span>
                  <span className="block truncate text-[12.5px] text-fg-subtle">Step {stepOf(s)} of {s.total} · {ago(s.at)}</span>
                </span>
                <Icon icon={ArrowRight01Icon} size={15} className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          ))}
          {courseNextLesson && (
            <li>
              <Link href={lessonHref(courseNextLesson.slug)} className="group flex h-full items-center gap-3 rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-line-strong">
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-subtle text-fg-muted">
                  <Icon icon={BookOpen01Icon} size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-medium text-fg">{COURSE.short}: {courseNextLesson.title}</span>
                  <span className="block truncate text-[12.5px] text-fg-subtle">{course.done.length} of {AUTHORED_LESSONS} lessons done · up next</span>
                </span>
                <Icon icon={ArrowRight01Icon} size={15} className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5" />
              </Link>
            </li>
          )}
        </ul>
      )}
    </section>
  );
}
