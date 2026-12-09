"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { CONTEST_BY_ID, fmtDuration, fmtWhen, type Contest } from "@/lib/compete/contests-data";
import { contestsStore, useContestClock, useContestState } from "@/lib/compete/contests-store";
import { suggestedSplit } from "@/lib/compete/plan";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon } from "../ui";
import { HostMark } from "./shared";

/** Where the round stands out: the easiest start, the problem where most people drop off, and the hardest. */
function read(c: Contest) {
  const p = c.problems;
  let hinge = 1;
  let drop = 0;
  for (let i = 1; i < p.length; i++) {
    const d = p[i - 1].solvedPct - p[i].solvedPct;
    if (d > drop) {
      drop = d;
      hinge = i;
    }
  }
  return [
    { title: `${p[0].label} is the warm-up`, text: `${p[0].solvedPct}% solve it. Take the points fast and do not linger.` },
    { title: `${p[hinge].label} is the hinge`, text: `The biggest drop-off: ${p[hinge - 1].solvedPct}% solve ${p[hinge - 1].label}, only ${p[hinge].solvedPct}% solve ${p[hinge].label}. Budget your time here.` },
    { title: `${p[p.length - 1].label} is a stretch`, text: `${p[p.length - 1].solvedPct}% solve it. Read it once for ideas, then decide.` },
  ];
}

/** The round as one bar, cut into the minutes you gave each problem. */
function SplitBar({ c, split }: { c: Contest; split: number[] }) {
  const planned = split.reduce((a, b) => a + b, 0);
  return (
    <div className="flex h-9 overflow-hidden rounded-xl bg-subtle" role="img" aria-label={`Planned ${planned} of ${c.durationMin} minutes`}>
      {c.problems.map((p, i) => (
        <div key={p.label} className="grid place-items-center overflow-hidden border-r border-panel bg-accent text-[12px] font-semibold text-on-accent" style={{ width: `${Math.min(100, (split[i] / c.durationMin) * 100)}%`, opacity: 0.5 + (i / Math.max(1, c.problems.length - 1)) * 0.5 }}>
          {split[i] >= 8 ? p.label : ""}
        </div>
      ))}
    </div>
  );
}

/** A read-only look at your plan on the round page, with the way to edit it. */
export function PlanSummary({ c, href }: { c: Contest; href: string }) {
  const { split: saved } = useContestState();
  const hasPlan = !!saved[c.id];
  const split = saved[c.id] ?? suggestedSplit(c);
  const planned = split.reduce((a, b) => a + b, 0);
  return (
    <section aria-label="Your plan" className="rounded-2xl border border-line bg-panel p-5">
      <div className="flex items-start gap-3">
        <SenLive size={36} />
        <div className="min-w-0 flex-1">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{hasPlan ? "Your plan" : "Sen's plan for this round"}</h2>
          <p className="mt-0.5 text-[13px] leading-relaxed text-fg-muted">{hasPlan ? `${planned} of ${c.durationMin} minutes planned, ${c.durationMin - planned} as buffer.` : "Not set yet. This is Sen's suggested split. Make it yours before the clock starts."}</p>
        </div>
        <Link href={href} className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-line px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
          {hasPlan ? "Edit plan" : "Make a plan"} <Icon icon={ArrowRight01Icon} size={13} />
        </Link>
      </div>
      <div className="mt-4"><SplitBar c={c} split={split} /></div>
    </section>
  );
}

/** The plan page: split your time, see what to expect, and tick off the checklist before the round. */
export function ContestPlan({ id }: { id: string }) {
  const c = CONTEST_BY_ID[id];
  const { today, preview } = useContestClock(id);
  const { checks, split: saved } = useContestState();
  const { askSenior } = useShell();
  const q = preview ? `?clock=${preview}` : "";
  const suggested = suggestedSplit(c);
  const split = saved[c.id] ?? suggested;
  const planned = split.reduce((a, b) => a + b, 0);
  const buffer = c.durationMin - planned;
  const done = checks[c.id] ?? [];
  const hasPlan = !!saved[c.id];
  const items: { key: string; title: string; text: string; auto?: boolean; action?: () => void; cta?: string }[] = [
    { key: "warmup", title: "Warm up", text: "One easy problem, ten minutes, to wake your hands up.", cta: "Warm me up", action: () => askSenior(`Warm me up for "${c.name}" with one easy problem on ${c.topics.join(", ")}. Ten minutes.`) },
    { key: "plan", title: "Set your time split", text: "Decide minutes per problem before the clock starts.", auto: hasPlan },
    { key: "setup", title: "Set up your space", text: "Pick your language, close other tabs, charge your laptop." },
    { key: "reset", title: "Water and a short walk", text: "Five minutes away from the screen. It helps more than one more problem." },
  ];
  const insights = read(c);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href={`/compete/contests/${c.id}${q}`} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> {c.name}
      </Link>

      <header className="mt-3 flex items-center gap-4">
        <HostMark host={c.host} size={52} />
        <div className="min-w-0">
          <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[30px]">Plan your round</h1>
          <p className="mt-0.5 text-[13.5px] text-fg-muted">{c.name} · {fmtWhen(c, today)} · {fmtDuration(c.durationMin)}</p>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-label="Time split" className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
            <div className="flex items-start gap-3">
              <SenLive size={40} />
              <div className="min-w-0 flex-1">
                <h2 className="text-[17px] font-semibold tracking-[-0.02em] text-fg">Split your time</h2>
                <p className="mt-0.5 text-[13.5px] leading-relaxed text-fg-muted">Most rounds are lost to one problem that ate the clock. Decide the minutes now, and Sen tells you when you are over during the round.</p>
              </div>
            </div>

            <div className="mt-5"><SplitBar c={c} split={split} /></div>
            <p className={cn("mt-2 text-[12.5px] tabular-nums", buffer < 0 ? "font-medium text-danger" : "text-fg-subtle")} aria-live="polite">
              {buffer < 0 ? `${-buffer} min more than the round. Take it from the last problem.` : `${planned} of ${c.durationMin} min planned · ${buffer} min buffer`}
            </p>

            <ul className="mt-4 flex flex-col gap-3">
              {c.problems.map((p, i) => (
                <li key={p.label} className="grid grid-cols-[28px_minmax(0,1fr)_56px] items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-lg bg-subtle text-[12.5px] font-semibold text-fg-muted">{p.label}</span>
                  <label className="block">
                    <span className="sr-only">Minutes for problem {p.label}</span>
                    <input
                      type="range"
                      min={5}
                      max={Math.round(c.durationMin * 0.6)}
                      step={5}
                      value={split[i]}
                      onChange={(e) => contestsStore.setSplit(c.id, split.map((v, j) => (j === i ? Number(e.target.value) : v)))}
                      className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
                    />
                  </label>
                  <span className="text-right text-[13px] font-medium tabular-nums text-fg">{split[i]} min</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => contestsStore.setSplit(c.id, suggested)} className="inline-flex h-9 items-center gap-2 rounded-xl border border-line pl-2.5 pr-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
                <SenLive size={20} /> Use Sen&apos;s split
              </button>
            </div>
          </section>

          <section aria-label="What to expect">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">What to expect</h2>
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {insights.map((i) => (
                <li key={i.title} className="rounded-2xl bg-subtle p-4">
                  <p className="text-[14px] font-semibold tracking-[-0.01em] text-fg">{i.title}</p>
                  <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{i.text}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start" aria-label="Before you start">
          <section className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-baseline justify-between">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Before you start</h2>
              <span className="text-[12px] tabular-nums text-fg-subtle">{items.filter((i) => i.auto || done.includes(i.key)).length} of {items.length}</span>
            </div>
            <ul className="mt-3 flex flex-col gap-1">
              {items.map((i) => {
                const on = i.auto || done.includes(i.key);
                return (
                  <li key={i.key} className="rounded-xl px-2 py-2">
                    <div className="flex items-start gap-3">
                      <button
                        type="button"
                        role="checkbox"
                        aria-checked={on}
                        aria-label={i.title}
                        disabled={i.auto}
                        onClick={() => contestsStore.toggleCheck(c.id, i.key)}
                        className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border transition-colors", on ? "border-success bg-success text-white" : "border-line-strong hover:border-fg-subtle")}
                      >
                        {on && <Icon icon={Tick02Icon} size={12} strokeWidth={3.2} />}
                      </button>
                      <div className="min-w-0">
                        <p className={cn("text-[13.5px] font-medium", on ? "text-fg-subtle line-through" : "text-fg")}>{i.title}</p>
                        <p className="text-[12.5px] leading-relaxed text-fg-subtle">{i.text}</p>
                        {i.action && !on && (
                          <button type="button" onClick={i.action} className="mt-1.5 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-fg hover:underline">{i.cta} <Icon icon={ArrowRight01Icon} size={12} /></button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            <Link href={`/compete/contests/${c.id}${q}`} className="mt-4 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl border border-line text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
              Back to round details
            </Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
