"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, CancelCircleIcon, CheckmarkCircle02Icon, QuoteUpIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { quizStore, useScores } from "@/lib/practice/quizzes";
import type { Quiz } from "@/lib/practice/quizzes-data";
import { useShell } from "../shell/shell-context";
import { SenOrb } from "../learn2/sen-orb";
import { Icon, SenMark } from "../ui";
import { SealScore } from "./rings";

const LETTERS = ["A", "B", "C", "D"];

function Why({ children, lead }: { children: React.ReactNode; lead?: string }) {
  return (
    <figure className="relative rounded-lg bg-subtle px-3.5 py-3 pl-11">
      <span className="absolute left-3 top-3 grid size-6 place-items-center rounded-full bg-accent-soft text-accent-fg">
        <Icon icon={QuoteUpIcon} size={13} />
      </span>
      <figcaption className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">{lead ?? "Why"}</figcaption>
      <blockquote className="mt-1 text-[13.5px] leading-relaxed text-fg-muted">{children}</blockquote>
    </figure>
  );
}

function SenAsk({ title, hint, onClick }: { title: string; hint: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3 rounded-xl bg-subtle px-3.5 py-3 text-left transition-colors hover:bg-hover">
      <SenMark size={28} />
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-semibold text-fg">{title}</span>
        <span className="block text-[12.5px] text-fg-muted">{hint}</span>
      </span>
      <Icon icon={ArrowRight01Icon} size={15} className="shrink-0 text-fg-subtle" />
    </button>
  );
}

export function QuizRunner({ quiz }: { quiz: Quiz }) {
  const { askSenior } = useShell();
  const best = useScores()[quiz.id];
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<(number | undefined)[]>(() => quiz.questions.map(() => undefined));
  const [finished, setFinished] = useState(false);
  const [open, setOpen] = useState<number[]>([]);

  const total = quiz.questions.length;
  const q = quiz.questions[idx];
  const picked = answers[idx] ?? null;
  const answeredCount = answers.filter((a) => a !== undefined).length;
  const correct = answers.filter((a, i) => a === quiz.questions[i].answer).length;
  const pct = Math.round((correct / total) * 100);
  const isLast = idx + 1 === total;

  const choose = (i: number) => {
    if (picked !== null) return;
    setAnswers((a) => a.map((x, j) => (j === idx ? i : x)));
  };
  const prev = () => setIdx((i) => Math.max(0, i - 1));
  const next = () => {
    if (picked === null) return;
    if (!isLast) return setIdx(idx + 1);
    quizStore.record(quiz.id, pct);
    setFinished(true);
  };
  const retake = () => {
    setIdx(0);
    setAnswers(quiz.questions.map(() => undefined));
    setFinished(false);
    setOpen([]);
  };
  const misses = quiz.questions.filter((_, i) => answers[i] !== quiz.questions[i].answer);

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-6 sm:px-6 lg:py-8">
      <Link href="/practice/quizzes" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Quizzes
      </Link>

      <header className="mt-3">
        <p className="text-[12.5px] font-medium text-fg-subtle">Chapter {quiz.chapter} · {quiz.topic}</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.035em] text-fg">{quiz.title}</h1>
      </header>

      {!finished ? (
        <>
          <div className="mt-5">
            <div className="flex items-baseline justify-between text-[12.5px] tabular-nums text-fg-subtle">
              <span>Question {idx + 1} of {total}</span>
              <span>{answeredCount} of {total} answered</span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle" role="progressbar" aria-valuenow={answeredCount} aria-valuemin={0} aria-valuemax={total} aria-label="Quiz progress">
              <div className="h-full rounded-full bg-accent transition-[width] duration-300" style={{ width: `${(answeredCount / total) * 100}%` }} />
            </div>
          </div>

          <section className="mt-5 rounded-2xl border border-line bg-panel p-5 sm:p-7" aria-live="polite">
            <h2 className="text-[20px] font-semibold leading-snug tracking-[-0.02em] text-fg">{q.q}</h2>

            <ul className="mt-5 flex flex-col gap-2.5" role="radiogroup" aria-label="Answers">
              {q.options.map((o, i) => {
                const reveal = picked !== null;
                const isRight = i === q.answer;
                const isPicked = i === picked;
                return (
                  <li key={o}>
                    <button
                      type="button"
                      role="radio"
                      aria-checked={isPicked}
                      disabled={reveal}
                      onClick={() => choose(i)}
                      className={cn(
                        "flex w-full items-center gap-3.5 rounded-xl border px-4 py-3.5 text-left transition-colors",
                        !reveal && "border-line hover:border-line-strong hover:bg-hover",
                        reveal && isRight && "border-success/50 bg-success/10",
                        reveal && isPicked && !isRight && "border-danger/50 bg-danger/10",
                        reveal && !isRight && !isPicked && "border-line opacity-55",
                      )}
                    >
                      <span className={cn("grid size-7 shrink-0 place-items-center rounded-lg text-[12.5px] font-semibold", reveal && isRight ? "bg-success text-white" : reveal && isPicked ? "bg-danger text-white" : "bg-subtle text-fg-muted")}>{LETTERS[i]}</span>
                      <span className="flex-1 text-[14.5px] text-fg">{o}</span>
                      {reveal && isRight && <Icon icon={CheckmarkCircle02Icon} size={18} className="text-success" />}
                      {reveal && isPicked && !isRight && <Icon icon={CancelCircleIcon} size={18} className="text-danger" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>

          {picked === null ? (
            <div className="mt-4">
              <SenAsk
                title="Stuck? Ask Sen for a hint"
                hint="A nudge, not the answer."
                onClick={() => askSenior(`I'm on the "${quiz.title}" quiz. Question: "${q.q}" Options: ${q.options.join(" | ")}. Give me a hint without telling me the answer.`)}
              />
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3">
              <Why lead={picked === q.answer ? "Right" : "Not quite"}>{q.why}</Why>
              <SenAsk
                title={picked === q.answer ? "Want to go a bit deeper?" : "Ask Sen to explain this one"}
                hint={picked === q.answer ? "Sen can show it another way." : "Plain words, no jargon."}
                onClick={() =>
                  askSenior(
                    picked === q.answer
                      ? `On the "${quiz.title}" quiz I got "${q.q}" right (${q.options[q.answer]}). Can you explain it another way?`
                      : `On the "${quiz.title}" quiz I answered "${q.options[picked]}" for "${q.q}", but the answer is "${q.options[q.answer]}". Why was I wrong?`,
                  )
                }
              />
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={prev}
              disabled={idx === 0}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-line disabled:hover:bg-transparent disabled:hover:text-fg-muted"
            >
              <Icon icon={ArrowLeft01Icon} size={15} /> Previous
            </button>
            <button
              type="button"
              onClick={next}
              disabled={picked === null}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-5 text-[14.5px] font-semibold transition-[filter,transform] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-subtle disabled:hover:brightness-100 btn-primary"
            >
              {isLast ? "See result" : "Next question"} <Icon icon={ArrowRight01Icon} size={16} />
            </button>
          </div>
        </>
      ) : (
        <div aria-live="polite">
          <section aria-label="Result" className="relative mt-5 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
            <div className="relative grid gap-6 p-6 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-8">
              <div className="mx-auto md:mx-0"><SealScore pct={pct} size={136} label="your score" /></div>

              <div className="min-w-0 text-center md:text-left">
                <p className="flex items-center justify-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/50 md:justify-start">
                  <Icon icon={CheckmarkCircle02Icon} size={13} /> Quiz complete
                </p>
                <h2 className="mt-2 flex items-center justify-center gap-2.5 text-[30px] font-semibold leading-tight tracking-[-0.035em] md:justify-start">
                  <SenOrb size={34} state={pct >= 80 ? "cheer" : "idle"} />
                  {pct >= 80 ? "Strong work" : pct >= 50 ? "Getting there" : "Worth another pass"}
                </h2>
                <p className="mt-1.5 max-w-[44ch] text-[14px] leading-relaxed text-white/60">
                  {misses.length === 0 ? "You got every question right. Nothing to review." : `You got ${correct} of ${total} right. Open the ones you missed below to see why.`}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 md:justify-start">
                  <button type="button" onClick={retake} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-5 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                    <Icon icon={RefreshIcon} size={15} /> Retake
                  </button>
                  <Link href="/practice/quizzes" className="inline-flex h-11 items-center rounded-xl bg-white/10 px-5 text-[14px] font-medium ring-1 ring-white/15 transition-colors hover:bg-white/15">All quizzes</Link>
                </div>
              </div>

              <dl className="grid grid-cols-3 gap-x-6 gap-y-3 text-center md:grid-cols-1 md:border-l md:border-white/10 md:pl-8 md:text-left">
                <div>
                  <dt className="flex items-center justify-center gap-1.5 text-[12px] text-white/50 md:justify-start"><span className="size-1.5 rounded-full bg-[#34d399]" /> Correct</dt>
                  <dd className="mt-0.5 text-[20px] font-semibold tabular-nums tracking-[-0.02em]">{correct}<span className="text-[13px] font-medium text-white/40"> / {total}</span></dd>
                </div>
                <div>
                  <dt className="flex items-center justify-center gap-1.5 text-[12px] text-white/50 md:justify-start"><span className="size-1.5 rounded-full bg-[#f87171]" /> Missed</dt>
                  <dd className="mt-0.5 text-[20px] font-semibold tabular-nums tracking-[-0.02em]">{misses.length}</dd>
                </div>
                <div>
                  <dt className="text-[12px] text-white/50">Best score</dt>
                  <dd className="mt-0.5 text-[20px] font-semibold tabular-nums tracking-[-0.02em]">{best ?? pct}%</dd>
                </div>
              </dl>
            </div>
          </section>

          {misses.length > 0 && (
            <button
              type="button"
              onClick={() => askSenior(`I just took the "${quiz.title}" quiz and missed: ${misses.map((m) => `"${m.q}"`).join("; ")}. Can you explain what I got wrong?`)}
              className="mt-4 flex w-full items-center gap-3 rounded-xl border border-line bg-panel px-3.5 py-3 text-left transition-colors hover:border-line-strong hover:bg-hover"
            >
              <SenMark size={30} />
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-semibold text-fg">Go through what you missed</span>
                <span className="block text-[12.5px] text-fg-muted">Sen will explain each one in plain words.</span>
              </span>
              <Icon icon={ArrowRight01Icon} size={15} className="text-fg-subtle" />
            </button>
          )}

          <section aria-label="Review" className="mt-7">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-baseline gap-2">
                <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Review your answers</h2>
                <span className="text-[12.5px] tabular-nums text-fg-subtle">{correct} of {total} right</span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(open.length === total ? [] : quiz.questions.map((_, i) => i))}
                className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"
              >
                {open.length === total ? "Collapse all" : "Expand all"}
              </button>
            </div>

            <ol className="mt-3 flex flex-col gap-2.5">
              {quiz.questions.map((qq, i) => {
                const mine = answers[i];
                const ok = mine === qq.answer;
                const isOpen = open.includes(i);
                return (
                  <li key={qq.q}>
                    <div className={cn("overflow-hidden rounded-xl border bg-panel transition-colors", isOpen ? "border-line-strong" : "border-line")}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))}
                        className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-subtle/40"
                      >
                        <span className={cn("grid size-6 shrink-0 place-items-center rounded-full", ok ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>
                          <Icon icon={ok ? CheckmarkCircle02Icon : CancelCircleIcon} size={15} />
                        </span>
                        <span className="min-w-0 flex-1 text-[14.5px] font-medium leading-snug text-fg"><span className="mr-2 text-fg-subtle tabular-nums">{i + 1}.</span>{qq.q}</span>
                        <span className={cn("hidden h-6 shrink-0 items-center rounded-full px-2.5 text-[12px] font-semibold sm:inline-flex", ok ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>{ok ? "Correct" : "Missed"}</span>
                        <Icon icon={ArrowRight01Icon} size={15} className={cn("shrink-0 text-fg-subtle transition-transform", isOpen && "rotate-90")} />
                      </button>

                      {isOpen && (
                        <div className={cn("grid gap-2.5 border-t border-line px-4 py-4", !ok && "sm:grid-cols-2")}>
                          <div className={cn("rounded-lg px-3.5 py-2.5", ok ? "bg-success/10" : "bg-danger/10")}>
                            <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Your answer</p>
                            <p className="mt-0.5 text-[14px] font-medium text-fg">{mine !== undefined ? qq.options[mine] : "No answer"}</p>
                          </div>
                          {!ok && (
                            <div className="rounded-lg bg-success/10 px-3.5 py-2.5">
                              <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Correct answer</p>
                              <p className="mt-0.5 text-[14px] font-medium text-fg">{qq.options[qq.answer]}</p>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {isOpen && <div className="mt-2.5"><Why>{qq.why}</Why></div>}
                  </li>
                );
              })}
            </ol>
          </section>
        </div>
      )}
    </div>
  );
}
