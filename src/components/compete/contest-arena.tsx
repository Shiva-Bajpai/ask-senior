"use client";

import { Link01Icon, PlayIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { times, type Contest } from "@/lib/compete/contests-data";
import { useContestState } from "@/lib/compete/contests-store";
import { nudgeFor, suggestedSplit } from "@/lib/compete/plan";
import { PROBLEM_BY_ID } from "@/lib/practice/data";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon } from "../ui";
import { DiffBadge } from "../practice/controls";
import { Standings } from "./standings";

const clock = (ms: number) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(s / 3600);
  return `${h > 0 ? `${h}:` : ""}${String(Math.floor((s % 3600) / 60)).padStart(h > 0 ? 2 : 1, "0")}:${String(s % 60).padStart(2, "0")}`;
};

type Run = { current: string | null; since: number; spent: Record<string, number>; solved: Record<string, number>; parked: string[]; hints: number };

/**
 * The live round. Ask Senior rounds open each problem in the workspace; rounds on other platforms are played there
 * while Sen tracks time beside them. Sen only coaches pace during a rated round: it never gives hints.
 */
export function Arena({ c, now, today, virtual, own }: { c: Contest; now: Date; today: Date; virtual: boolean; own: boolean }) {
  const { split: saved } = useContestState();
  const { askSenior } = useShell();
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [run, setRun] = useState<Run>({ current: null, since: 0, spent: {}, solved: {}, parked: [], hints: 0 });
  const nowMs = now.getTime();

  const start = virtual ? startedAt : times(c, today).start.getTime();
  const total = c.durationMin * 60_000;

  if (start === null) {
    return (
      <div className="grid min-h-[calc(100vh-300px)] place-items-center">
        <section aria-label="Start virtual round" className="max-w-[520px] px-2 py-4 text-center">
          <SenLive size={52} />
          <h2 className="mt-3 text-[22px] font-semibold tracking-[-0.03em] text-fg">Ready for a virtual round?</h2>
          <p className="mx-auto mt-1.5 max-w-[42ch] text-[14px] leading-relaxed text-fg-muted">
            {c.problems.length} problems, {c.durationMin} minutes, the same clock as the real round. It is unrated. Sen can give you a hint for a 5 minute penalty.
          </p>
          <button type="button" onClick={() => setStartedAt(nowMs)} className="btn-primary mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-7 text-[14.5px] font-semibold active:scale-[0.98]">
            <Icon icon={PlayIcon} size={15} strokeWidth={2.2} /> Start the clock
          </button>
        </section>
      </div>
    );
  }

  const elapsed = Math.min(total, Math.max(0, nowMs - start));
  const left = total - elapsed;
  const elapsedMin = elapsed / 60_000;
  const planArr = saved[c.id] ?? suggestedSplit(c);
  const plan = Object.fromEntries(c.problems.map((p, i) => [p.label, planArr[i]]));
  const labels = c.problems.map((p) => p.label);

  const spentSec = (l: string) => (run.spent[l] ?? 0) + (run.current === l ? (nowMs - run.since) / 1000 : 0);
  const bank = (r: Run): Run => (r.current ? { ...r, spent: { ...r.spent, [r.current]: (r.spent[r.current] ?? 0) + (nowMs - r.since) / 1000 } } : r);
  const focus = (l: string) => setRun((r) => ({ ...bank(r), current: l, since: nowMs, parked: r.parked.filter((x) => x !== l) }));
  const solve = (l: string) => setRun((r) => ({ ...bank(r), current: r.current === l ? null : r.current, since: nowMs, solved: { ...r.solved, [l]: Math.round(elapsedMin) } }));
  const unsolve = (l: string) => setRun((r) => ({ ...r, solved: Object.fromEntries(Object.entries(r.solved).filter(([k]) => k !== l)) }));
  const park = (l: string) => setRun((r) => ({ ...bank(r), current: null, since: nowMs, parked: [...new Set([...r.parked, l])] }));

  const solvedLabels = Object.keys(run.solved);
  const penalty = Object.values(run.solved).reduce((a, b) => a + b, 0) + run.hints * 5;
  const spentMin = Object.fromEntries(labels.map((l) => [l, spentSec(l) / 60]));
  const nudge = nudgeFor({ elapsedMin, durationMin: c.durationMin, current: run.current, spentMin, solved: solvedLabels, parked: run.parked, split: plan, labels });

  // How many problems the plan says should be done by now, against how many are.
  const ends = planArr.map((_, i) => planArr.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const expected = ends.filter((e) => e <= elapsedMin).length;
  const behind = solvedLabels.length < expected;
  const marks = ends.slice(0, -1);
  const over = left <= 0;

  return (
    <div className="mt-6 flex flex-col gap-6">
      <section aria-label="Round clock" className="rounded-3xl border border-line bg-panel p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">
              {over ? "Round over" : <><span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-success" /></span> {virtual ? "Virtual round" : "Live"}</>}
            </p>
            <p className="mt-1.5 text-[46px] font-semibold leading-none tabular-nums tracking-[-0.045em] text-fg sm:text-[56px]" role="timer" aria-label={`${clock(left)} left`}>{clock(left)}</p>
            <p className="mt-1.5 text-[12.5px] text-fg-subtle">left of {c.durationMin} minutes</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className={cn("inline-flex h-8 items-center rounded-full px-3 text-[12.5px] font-semibold", behind ? "bg-streak/15 text-streak" : "bg-success/12 text-success")}>{behind ? "Behind plan" : "On plan"}</span>
            <span className="inline-flex h-8 items-center rounded-full bg-subtle px-3 text-[12.5px] font-medium tabular-nums text-fg-muted">{solvedLabels.length} of {c.problems.length} solved</span>
          </div>
        </div>
        <div className="relative mt-5">
          <div className="h-2 overflow-hidden rounded-full bg-accent/15" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((elapsed / total) * 100)} aria-label="Round progress">
            <div className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${(elapsed / total) * 100}%` }} />
          </div>
          {marks.map((m, i) => (
            <span key={i} aria-hidden="true" title={`Plan: ${labels[i]} done by ${m} min`} className="absolute top-[-3px] h-[14px] w-0.5 rounded-full bg-fg-subtle/60" style={{ left: `${(m / c.durationMin) * 100}%` }} />
          ))}
        </div>
        <p className="mt-2 text-[12px] text-fg-subtle">The ticks are your plan: where each problem should be done by.</p>
      </section>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Problems" className="min-w-0">
          <ul className="flex flex-col gap-3">
            {c.problems.map((p) => {
              const l = p.label;
              const done = l in run.solved;
              const here = run.current === l;
              const parked = run.parked.includes(l);
              const spent = spentSec(l);
              const planned = plan[l] * 60;
              const pr = p.practiceId ? PROBLEM_BY_ID[p.practiceId] : undefined;
              return (
                <li key={l} className={cn("rounded-2xl border bg-panel p-4 transition-colors", here ? "border-accent" : "border-line")}>
                  <div className="flex items-start gap-3">
                    <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl text-[14px] font-semibold", done ? "bg-success text-white" : here ? "bg-accent text-on-accent" : "bg-subtle text-fg-muted")}>
                      {done ? <Icon icon={Tick02Icon} size={16} strokeWidth={3} /> : l}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">{pr ? pr.title : `Problem ${l}`}</h3>
                        {pr && <DiffBadge d={pr.diff} />}
                        <span className="text-[12.5px] tabular-nums text-fg-subtle">{p.points} pts</span>
                        {parked && !done && <span className="rounded-md bg-subtle px-1.5 py-0.5 text-[11.5px] font-medium text-fg-muted">Parked</span>}
                      </div>
                      <p className="mt-0.5 text-[12.5px] text-fg-subtle">{pr ? pr.topic : `Read it on ${c.host}`}{done && <> · solved at {run.solved[l]} min</>}</p>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                          <div className={cn("h-full rounded-full transition-[width] duration-1000 ease-linear", spent > planned ? "bg-streak" : "bg-accent")} style={{ width: `${Math.min(100, (spent / planned) * 100)}%` }} />
                        </div>
                        <span className={cn("shrink-0 text-[12px] tabular-nums", spent > planned ? "font-medium text-streak" : "text-fg-subtle")}>{clock(spent * 1000)} / {plan[l]}m</span>
                      </div>

                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        {!done && !here && (
                          <button type="button" onClick={() => focus(l)} className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-[12.5px] font-semibold active:scale-[0.97]">{parked ? "Return to it" : "Start working"}</button>
                        )}
                        {here && <button type="button" onClick={() => park(l)} className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">Park it</button>}
                        {!done && (
                          pr ? (
                            <Link href={`/practice/problems/${pr.id}`} target="_blank" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">Open in editor <Icon icon={Link01Icon} size={12} /></Link>
                          ) : c.url ? (
                            <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">Open on {c.host} <Icon icon={Link01Icon} size={12} /></a>
                          ) : null
                        )}
                        {!done ? (
                          <button type="button" onClick={() => solve(l)} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold text-success transition-colors hover:bg-success/10"><Icon icon={Tick02Icon} size={12} strokeWidth={3} /> {own ? "Mark solved" : "I solved it"}</button>
                        ) : (
                          <button type="button" onClick={() => unsolve(l)} className="inline-flex h-8 items-center rounded-lg px-3 text-[12.5px] font-medium text-fg-subtle hover:bg-hover hover:text-fg">Undo</button>
                        )}
                      </div>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start" aria-label="Sen and standings">
          <section aria-label="Sen's corner" className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-start gap-3">
              <SenLive size={40} />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Sen&apos;s corner</p>
                <p className={cn("mt-1 text-[13.5px] leading-relaxed", nudge.tone === "warn" ? "font-medium text-fg" : "text-fg-muted")} aria-live="polite">{nudge.text}</p>
                {nudge.park && (
                  <button type="button" onClick={() => park(nudge.park!)} className="mt-2.5 inline-flex h-8 items-center rounded-lg bg-subtle px-3 text-[12.5px] font-medium text-fg transition-colors hover:bg-hover">Park {nudge.park}</button>
                )}
              </div>
            </div>
            <p className="mt-3 rounded-xl bg-subtle px-3 py-2 text-[12.5px] leading-relaxed text-fg-subtle">
              {virtual ? (
                <>Hints are on in a virtual round, for a 5 minute penalty each. <button type="button" onClick={() => { setRun((r) => ({ ...r, hints: r.hints + 1 })); askSenior(`I'm in a virtual round of "${c.name}". Give me a small hint for problem ${run.current ?? "A"}, no answer.`); }} className="font-medium text-accent-fg hover:underline">Ask for a hint</button>{run.hints > 0 && <> · {run.hints} used</>}</>
              ) : (
                "Sen coaches pace only in a rated round. Hints and solutions open when it ends."
              )}
            </p>
          </section>

          <Standings solved={solvedLabels.length} penalty={penalty} />
        </aside>
      </div>
    </div>
  );
}
