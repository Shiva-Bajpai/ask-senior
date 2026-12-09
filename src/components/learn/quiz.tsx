"use client";

import { ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import type { Question } from "@/lib/learn/dsa";
import { Icon } from "../ui";
import { useShell } from "../shell/shell-context";
import { CodeBlock } from "./blocks";

export type QuizProgress = { i: number; picked: number | null; score: number; finished?: boolean };

export function Quiz({ questions, onFinish, initial, onProgress }: { questions: Question[]; onFinish: (score: number) => void; initial?: QuizProgress; onProgress?: (p: QuizProgress) => void }) {
  const { askSenior } = useShell();
  const [i, setI] = useState(initial?.i ?? 0);
  const [picked, setPicked] = useState<number | null>(initial?.picked ?? null);
  const [score, setScore] = useState(initial?.score ?? 0);
  const [finished, setFinished] = useState(initial?.finished ?? false);
  // Lets a session remember where the learner was, so coming back does not mean answering again.
  useEffect(() => {
    onProgress?.({ i, picked, score, finished });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [i, picked, score, finished]);
  const q = questions[i];
  const answered = picked !== null;
  const correct = picked === q.answer;

  const choose = (n: number) => {
    if (answered) return;
    setPicked(n);
    if (n === q.answer) setScore((s) => s + 1);
  };
  const next = () => {
    if (i + 1 < questions.length) {
      setI(i + 1);
      setPicked(null);
    } else {
      setFinished(true);
      onFinish(score);
    }
  };

  return (
    <div>
      <div className="mb-4 flex items-center gap-1.5" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={i + (answered ? 1 : 0)}>
        {questions.map((_, n) => (
          <span key={n} className={cn("h-1 flex-1 rounded-full transition-colors", n < i || (n === i && answered) ? "bg-accent" : n === i ? "bg-accent/40" : "bg-hover")} />
        ))}
      </div>
      <p className="text-[12px] font-medium text-fg-subtle">
        Question {i + 1} of {questions.length}
      </p>
      <h3 className="mt-1 text-[17px] font-semibold leading-snug tracking-[-0.01em] text-fg">{q.q}</h3>
      {q.code && <CodeBlock lang="python" code={q.code} />}
      <div className="mt-4 flex flex-col gap-2">
        {q.options.map((o, n) => {
          const isAnswer = n === q.answer;
          return (
            <button
              key={o}
              type="button"
              onClick={() => choose(n)}
              disabled={answered}
              className={cn(
                "flex items-center gap-3 rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors",
                !answered && "border-line text-fg hover:border-accent hover:bg-accent-soft/50",
                answered && isAnswer && "border-success bg-success/10 text-fg",
                answered && picked === n && !isAnswer && "border-danger/50 bg-danger/[0.06] text-fg",
                answered && !isAnswer && picked !== n && "border-line text-fg-subtle",
              )}
            >
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border text-[11px] font-semibold", answered && isAnswer ? "border-success bg-success text-white" : "border-line-strong text-fg-subtle")}>
                {answered && isAnswer ? <Icon icon={Tick02Icon} size={13} strokeWidth={3} /> : "ABCD"[n]}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      {answered && (
        <div className="mt-4 animate-fade rounded-xl bg-subtle px-4 py-3 text-[14px] leading-relaxed text-fg-muted" aria-live="polite">
          <p>
            <span className={cn("font-semibold", correct ? "text-success" : "text-danger")}>{correct ? "Correct. " : "Not this time. "}</span>
            {q.why}
          </p>
          {!correct && (
            <button type="button" onClick={() => askSenior(`Explain why: ${q.q}`)} className="mt-2 text-[13px] font-medium text-accent-fg hover:underline">
              Ask Sen to walk me through it
            </button>
          )}
        </div>
      )}
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          onClick={next}
          disabled={!answered || finished}
          className="inline-flex h-10 items-center gap-1.5 rounded-xl px-4 text-[14px] font-semibold transition-[filter,transform] active:scale-[0.98] disabled:bg-hover disabled:text-fg-subtle disabled:hover:brightness-100 btn-primary"
        >
          {i + 1 < questions.length ? "Next question" : "See result"}
          <Icon icon={ArrowRight01Icon} size={16} />
        </button>
      </div>
    </div>
  );
}
