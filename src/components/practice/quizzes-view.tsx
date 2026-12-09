"use client";

import { ArrowRight01Icon, Clock01Icon, LockIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { QUIZZES } from "@/lib/practice/quizzes-data";
import { useScores } from "@/lib/practice/quizzes";
import { ChapterArt } from "../community/art";
import { Segmented } from "../community/shared";
import { Icon } from "../ui";
import { SealScore } from "./rings";
import { SenBuilder } from "./sen-builder";

type Filter = "all" | "todo" | "done";

const scoreTone = (n: number) => (n >= 80 ? "bg-success/15 text-success" : n >= 60 ? "bg-streak/15 text-streak" : "bg-danger/15 text-danger");

export function QuizzesView() {
  const scores = useScores();
  const isNew = useIsNew();
  const [filter, setFilter] = useState<Filter>("all");

  const taken = QUIZZES.filter((q) => scores[q.id] !== undefined);
  const avg = taken.length ? Math.round(taken.reduce((a, q) => a + scores[q.id], 0) / taken.length) : 0;
  const next = QUIZZES.find((q) => !q.locked && scores[q.id] === undefined);
  const shown = QUIZZES.filter((q) => (filter === "todo" ? scores[q.id] === undefined : filter === "done" ? scores[q.id] !== undefined : true));

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Quizzes</h1>
        <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">Short checks that Sen builds from each chapter you finish. Four questions, instant feedback, and a reason behind every answer.</p>
      </header>

      {next && (
        <section aria-label="Recommended quiz" className="relative mt-6 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
          <div className="relative grid gap-6 p-6 sm:p-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-8">
            <ChapterArt art={next.art} size={76} />
            <div className="min-w-0">
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/50">Recommended for you</p>
              <h2 className="mt-1.5 text-[28px] font-semibold leading-tight tracking-[-0.035em]">{next.title}</h2>
              <p className="mt-1 text-[13.5px] text-white/60">
                {next.questions.length} questions · about {next.mins} min {isNew ? "· a friendly first one to see how it works" : "· you are 2 checkpoints from finishing this chapter"}
              </p>
              <div className="mt-5">
                <Link href={`/practice/quizzes/${next.id}`} className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                  Start quiz <Icon icon={ArrowRight01Icon} size={16} />
                </Link>
              </div>
            </div>
            {taken.length > 0 && (
              <div className="hidden md:block">
                <SealScore pct={avg} size={120} label="Avg score" />
              </div>
            )}
          </div>
        </section>
      )}

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Chapter quizzes</h2>
          <span className="text-[12.5px] tabular-nums text-fg-subtle">{taken.length} of {QUIZZES.length} taken</span>
        </div>
        <Segmented
          label="Filter quizzes"
          value={filter}
          onChange={setFilter}
          options={[
            { id: "all", label: "All" },
            { id: "todo", label: "To do", count: QUIZZES.filter((q) => scores[q.id] === undefined).length },
            { id: "done", label: "Completed", count: taken.length },
          ]}
        />
      </div>

      {shown.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line-strong px-6 py-14 text-center">
          <p className="text-[14.5px] font-medium text-fg">Nothing here yet</p>
          <p className="mx-auto mt-1 max-w-[40ch] text-[13px] text-fg-muted">Finish a quiz and it will show up under Completed.</p>
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 md:grid-cols-2">
          {shown.map((q) => {
            const best = scores[q.id];
            const body = (
              <>
                <span className="relative shrink-0"><ChapterArt art={q.art} size={52} muted={q.locked} /></span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[15px] font-semibold tracking-[-0.015em] text-fg">{q.title}</span>
                  <span className="mt-0.5 flex items-center gap-2 text-[12.5px] text-fg-subtle">
                    {q.locked ? (
                      <>Unlocks after Chapter {q.chapter - 1}</>
                    ) : (
                      <>
                        <span className="tabular-nums">{q.questions.length} questions</span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 tabular-nums"><Icon icon={Clock01Icon} size={12} /> {q.mins} min</span>
                      </>
                    )}
                  </span>
                </span>
                {q.locked ? (
                  <span className="grid size-8 place-items-center rounded-full bg-subtle text-fg-subtle"><Icon icon={LockIcon} size={14} /></span>
                ) : best !== undefined ? (
                  <span className={cn("inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold tabular-nums", scoreTone(best))}>{best}%</span>
                ) : (
                  <span className="inline-flex h-7 items-center rounded-full bg-accent-soft px-3 text-[12.5px] font-semibold text-accent-fg">New</span>
                )}
              </>
            );
            return (
              <li key={q.id}>
                {q.locked ? (
                  <div aria-disabled="true" className="flex items-center gap-4 rounded-xl border border-dashed border-line p-4">{body}</div>
                ) : (
                  <Link href={`/practice/quizzes/${q.id}`} className="group flex items-center gap-4 rounded-xl border border-line bg-panel p-4 transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-raised">
                    {body}
                    <Icon icon={ArrowRight01Icon} size={15} className="text-fg-subtle transition-[transform,color] group-hover:translate-x-0.5 group-hover:text-fg" />
                  </Link>
                )}
              </li>
            );
          })}
          {filter === "all" && (
            <li className="md:col-span-2">
              <SenBuilder
                label="Build your own quiz"
                title="Build your own quiz"
                blurb="Tell Sen a topic and how many questions. Sen writes the quiz and explains every answer."
                placeholder="e.g. Hashing, 5 questions, a bit harder"
                ideas={["Big-O, 5 questions", "Two pointers, mixed difficulty", "Quiz me on what I missed"]}
                steps={["Reading your chapters", "Picking the ideas", "Writing the questions"]}
                prompt={(r) => `Build me a quiz: ${r}. Give a reason behind every answer.`}
              />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
