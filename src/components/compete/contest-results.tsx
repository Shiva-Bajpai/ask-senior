"use client";

import { ArrowRight01Icon, Link01Icon, PlayIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { cn } from "@/lib/cn";
import type { Contest } from "@/lib/compete/contests-data";
import { sampleSpent, SAMPLE_RESULT, suggestedSplit } from "@/lib/compete/plan";
import { PROBLEM_BY_ID } from "@/lib/practice/data";
import { EmptyState } from "../empty-art";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon } from "../ui";
import { Standings } from "./standings";
import { fmtCount } from "./shared";

/** After the round: where you finished, where the time went, and what Sen would do next. */
export function Results({ c, played }: { c: Contest; played: boolean }) {
  const { askSenior } = useShell();
  const result = c.result ?? SAMPLE_RESULT;
  const plan = suggestedSplit(c);
  const solvedCount = Math.min(result.solved, c.problems.length);
  const rows = c.problems.map((p, i) => {
    const solved = i < solvedCount;
    // An unsolved problem still shows the time you put into it, capped at its budget.
    const spent = solved ? sampleSpent(i) : Math.min(plan[i], Math.max(6, plan[i] - 8));
    return { p, i, solved, spent, planned: plan[i] };
  });
  const over = rows.filter((r) => r.solved).sort((a, b) => b.spent - b.planned - (a.spent - a.planned))[0];
  const near = rows.find((r) => !r.solved);
  const pct = Math.max(1, Math.round((result.rank / result.of) * 100));
  const virtualHref = `/compete/contests/${c.id}?mode=virtual`;

  const titleOf = (i: number) => (c.problems[i].practiceId ? PROBLEM_BY_ID[c.problems[i].practiceId!].title : `Problem ${c.problems[i].label}`);
  const insights = [
    over && over.spent > over.planned
      ? { title: `Time went to ${over.p.label}`, text: `You spent ${over.spent} min on ${over.p.label}, ${over.spent - over.planned} over its plan. That is the time the next problem needed.` }
      : { title: "You held your plan", text: "Every problem you solved came in close to its budget. That is the habit that wins rounds." },
    near
      ? { title: `${near.p.label} was within reach`, text: `You put ${near.spent} of ${near.planned} planned minutes into ${near.p.label} before the clock ran out. It is worth finishing now while it is fresh.` }
      : { title: "You cleared the board", text: "Nothing left to upsolve. Try a harder round next." },
    { title: `${c.problems[0].label} was a clean start`, text: `You took the quick points on ${c.problems[0].label} in ${sampleSpent(0)} min, against a ${plan[0]} min plan. Starting fast is what left time for the rest.` },
  ];

  if (!played) {
    return (
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="rounded-3xl border border-line bg-panel p-6">
          <EmptyState
            art="contests"
            title="You did not play this round"
            message="The round is over. You can still replay it under the same clock, or open the problems and solve them at your own pace."
            action={
              <Link href={virtualHref} className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-6 text-[14.5px] font-semibold active:scale-[0.98]">
                <Icon icon={PlayIcon} size={15} strokeWidth={2.2} /> Replay as a virtual round
              </Link>
            }
          />
        </section>
        <Standings solved={0} penalty={0} title="Final standings" />
      </div>
    );
  }

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-label="Your result" className="rounded-3xl border border-line bg-panel p-5 sm:p-7">
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Your result</p>
          <div className="mt-2 flex flex-wrap items-end gap-x-4 gap-y-2">
            <p className="text-[52px] font-semibold leading-none tabular-nums tracking-[-0.05em] text-fg">#{fmtCount(result.rank)}</p>
            <p className="pb-1.5 text-[14px] text-fg-muted">of <span className="tabular-nums">{fmtCount(result.of)}</span> · top <span className="tabular-nums">{pct}%</span></p>
            {result.delta !== null && c.format === "Rated" && (
              <span className={cn("mb-1.5 inline-flex h-7 items-center rounded-full px-3 text-[13px] font-semibold tabular-nums", result.delta >= 0 ? "bg-success/12 text-success" : "bg-danger/12 text-danger")}>{result.delta >= 0 ? "+" : ""}{result.delta} rating</span>
            )}
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-accent/15" aria-hidden="true">
            <div className="h-full rounded-full bg-accent" style={{ width: `${100 - pct}%` }} />
          </div>
          <dl className="mt-5 grid grid-cols-3 gap-2.5">
            {[
              [`${solvedCount} of ${c.problems.length}`, "Solved"],
              [`${result.penaltyMin} min`, "Penalty"],
              [String(c.problems.slice(0, solvedCount).reduce((a, p) => a + p.points, 0)), "Points"],
            ].map(([v, l]) => (
              <div key={l} className="rounded-xl bg-subtle px-3.5 py-2.5">
                <dd className="text-[17px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{v}</dd>
                <dt className="text-[12px] text-fg-subtle">{l}</dt>
              </div>
            ))}
          </dl>
        </section>

        <section aria-label="Time by problem" className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Where the time went</h2>
            <span className="text-[12.5px] text-fg-subtle">Spent against your plan</span>
          </div>
          <ul className="mt-4 flex flex-col gap-3.5">
            {rows.map((r) => {
              const max = Math.max(...rows.map((x) => Math.max(x.spent, x.planned)));
              return (
                <li key={r.p.label} className="grid grid-cols-[28px_minmax(0,1fr)_92px] items-center gap-3">
                  <span className={cn("grid size-7 place-items-center rounded-lg text-[12.5px] font-semibold", r.solved ? "bg-success text-white" : "bg-subtle text-fg-muted")}>
                    {r.solved ? <Icon icon={Tick02Icon} size={13} strokeWidth={3} /> : r.p.label}
                  </span>
                  <div className="relative h-2.5 rounded-full bg-subtle" role="img" aria-label={`${titleOf(r.i)}: ${r.spent} of ${r.planned} minutes planned`}>
                    <div className={cn("absolute inset-y-0 left-0 rounded-full", r.spent > r.planned ? "bg-streak" : r.solved ? "bg-success" : "bg-line-strong")} style={{ width: `${(r.spent / max) * 100}%` }} />
                    <span aria-hidden="true" className="absolute -inset-y-1 w-0.5 rounded-full bg-fg-subtle" style={{ left: `${(r.planned / max) * 100}%` }} />
                  </div>
                  <span className="text-right text-[12.5px] tabular-nums text-fg-muted">{r.spent} / {r.planned} min</span>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 text-[12px] text-fg-subtle">The dark tick is the minutes you planned.</p>
        </section>

        <section aria-label="Sen's debrief" className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-start gap-3">
            <SenLive size={40} />
            <div>
              <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-fg">Sen&apos;s debrief</h2>
              <p className="mt-0.5 text-[13.5px] text-fg-muted">Three things worth knowing, from how you spent the round.</p>
            </div>
          </div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-3">
            {insights.map((i) => (
              <li key={i.title} className="rounded-2xl bg-subtle p-4">
                <p className="text-[14px] font-semibold tracking-[-0.01em] text-fg">{i.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{i.text}</p>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => askSenior(`Debrief my round in "${c.name}". I solved ${solvedCount} of ${c.problems.length}. Tell me what to practise next.`)} className="mt-4 inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
            Talk it through with Sen <Icon icon={ArrowRight01Icon} size={14} />
          </button>
        </section>

        {rows.some((r) => !r.solved) && (
          <section aria-label="Upsolve" className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Upsolve</h2>
            <p className="mt-0.5 text-[13px] text-fg-subtle">The ones you did not finish. Solving them now is where the rating really comes from.</p>
            <ul className="mt-3 flex flex-col gap-2">
              {rows.filter((r) => !r.solved).map((r) => {
                const pr = r.p.practiceId ? PROBLEM_BY_ID[r.p.practiceId] : undefined;
                return (
                  <li key={r.p.label} className="flex items-center gap-3 rounded-xl bg-subtle px-3.5 py-2.5">
                    <span className="grid size-7 place-items-center rounded-lg bg-panel text-[12.5px] font-semibold text-fg-muted">{r.p.label}</span>
                    <span className="min-w-0 flex-1 truncate text-[13.5px] font-medium text-fg">{titleOf(r.i)}</span>
                    {pr ? (
                      <Link href={`/practice/problems/${pr.id}`} className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-[12.5px] font-semibold active:scale-[0.97]">Solve</Link>
                    ) : (
                      <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg">Open on {c.host} <Icon icon={Link01Icon} size={12} /></a>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start" aria-label="Standings and replay">
        <Standings solved={solvedCount} penalty={result.penaltyMin} title="Final standings" />
        <section className="rounded-2xl border border-line bg-panel p-4">
          <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Try it again</h2>
          <p className="mt-0.5 text-[12.5px] leading-relaxed text-fg-subtle">Replay this round under the same clock and beat your own time. It is unrated.</p>
          <Link href={virtualHref} className="mt-3 inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
            <Icon icon={PlayIcon} size={14} /> Replay as virtual
          </Link>
        </section>
      </aside>
    </div>
  );
}
