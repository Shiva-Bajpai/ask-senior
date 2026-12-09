import { BookOpen01Icon, Clock01Icon, CodeIcon, Target02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "../ui";
import { week } from "./data";

function fmtMinutes(m: number) {
  const h = Math.floor(m / 60);
  const r = m % 60;
  return h ? `${h}h ${r}m` : `${r}m`;
}

function Delta({ value, up, good = up }: { value: string; up: boolean; good?: boolean }) {
  return (
    <span className={cn("inline-flex items-center text-[12.5px] font-medium tabular-nums", good ? "text-success" : "text-danger")}>
      <span aria-hidden="true">{up ? "↑" : "↓"}</span>&nbsp;{value}
      <span className="sr-only"> {up ? "up" : "down"} vs last week</span>
    </span>
  );
}

function Cell({
  icon,
  label,
  value,
  unit,
  delta,
  caption,
  children,
  tone,
}: {
  icon: IconSvgElement;
  label: string;
  value: string;
  unit?: string;
  delta: ReactNode;
  caption: ReactNode;
  children: ReactNode;
  tone: string;
}) {
  return (
    <div
      style={{ ["--k" as string]: tone }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-panel px-5 pb-5 pt-4 transition-colors duration-200 hover:border-line-strong"
    >
      <dt className="flex items-center gap-2.5 text-[13px] font-medium text-fg-muted">
        <span className="grid size-7 place-items-center rounded-lg border border-line bg-subtle text-fg-muted">
          <Icon icon={icon} size={15} />
        </span>
        {label}
      </dt>
      <dd className="mt-3.5 flex items-center gap-2.5">
        <span className="text-[30px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-fg">
          {value}
          {unit && <span className="ml-0.5 text-[16px] font-medium tracking-normal text-fg-subtle">{unit}</span>}
        </span>
        {delta}
      </dd>
      <dd className="mt-5 h-10">{children}</dd>
      <dd className="mt-3.5 border-t border-line pt-3 text-[12.5px] leading-snug text-fg-subtle">{caption}</dd>
    </div>
  );
}

function TimeChart() {
  const { days, minutes, goal } = week.time;
  const max = Math.max(...minutes) * 1.05;
  return (
    <div className="relative flex h-full items-end gap-[5px]" role="img" aria-label={`Daily minutes: ${minutes.join(", ")}. Goal ${goal} minutes.`}>
      <span aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-line-strong" style={{ bottom: `${(goal / max) * 100}%` }} />
      {minutes.map((m, i) => {
        const today = i === minutes.length - 1;
        return (
          <span key={days[i]} className="group/bar relative flex h-full flex-1 items-end justify-center">
            <span
              className={cn(
                "w-2.5 rounded-t-full rounded-b-[2px] transition-colors",
                today ? "bg-[var(--k)]" : m >= goal ? "bg-[color-mix(in_oklab,var(--k)_45%,transparent)]" : "bg-[color-mix(in_oklab,var(--k)_20%,transparent)] group-hover/bar:bg-[color-mix(in_oklab,var(--k)_35%,transparent)]",
              )}
              style={{ height: `${Math.max(8, (m / max) * 100)}%` }}
            />
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1.5 hidden -translate-x-1/2 whitespace-nowrap rounded-md bg-fg px-1.5 py-0.5 text-[11px] font-medium text-panel group-hover/bar:block"
            >
              {days[i]} · {m}m
            </span>
          </span>
        );
      })}
    </div>
  );
}

function ChaptersChart() {
  const { done, target } = week.chapters;
  return (
    <div className="flex h-full items-end gap-1" role="img" aria-label={`${done} of ${target} chapters`}>
      {Array.from({ length: target }, (_, i) => (
        <span key={i} className={cn("h-2 flex-1 rounded-full", i < done ? "bg-[var(--k)]" : "bg-[color-mix(in_oklab,var(--k)_15%,transparent)]")} />
      ))}
    </div>
  );
}

function SolvedChart() {
  const { easy, medium, hard } = week.solved;
  const total = easy + medium + hard;
  const parts = [
    { n: easy, cls: "bg-[color-mix(in_oklab,var(--k)_30%,transparent)]", label: "easy" },
    { n: medium, cls: "bg-[color-mix(in_oklab,var(--k)_65%,transparent)]", label: "medium" },
    { n: hard, cls: "bg-[var(--k)]", label: "hard" },
  ];
  return (
    <div className="flex h-full flex-col justify-end gap-2">
      <div className="flex h-2 gap-[3px]" role="img" aria-label={`${easy} easy, ${medium} medium, ${hard} hard`}>
        {parts.map((p) => (
          <span key={p.label} className={cn("rounded-full", p.cls)} style={{ width: `${(p.n / total) * 100}%` }} />
        ))}
      </div>
      <p className="flex gap-3 text-[11.5px] tabular-nums text-fg-subtle" aria-hidden="true">
        {parts.map((p) => (
          <span key={p.label} className="inline-flex items-center gap-1.5">
            <span className={cn("size-1.5 rounded-full", p.cls)} />
            {p.n} {p.label}
          </span>
        ))}
      </p>
    </div>
  );
}

function AccuracyChart() {
  const { daily } = week.accuracy;
  const W = 200;
  const H = 36;
  const lo = Math.min(...daily) - 3;
  const hi = Math.max(...daily) + 3;
  const x = (i: number) => (i / (daily.length - 1)) * W;
  const y = (v: number) => (1 - (v - lo) / (hi - lo)) * H;
  const line = daily.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = daily.length - 1;
  return (
    <div className="relative h-full">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" role="img" aria-label={`Accuracy by day: ${daily.join(", ")} percent`}>
        <path d={line} fill="none" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" className="stroke-[var(--k)]" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--k)] ring-[3px] ring-panel"
        style={{ left: `${(x(last) / W) * 100}%`, top: `${(y(daily[last]) / H) * 100}%` }}
      />
    </div>
  );
}

export function WeekKpis({ compact = false }: { compact?: boolean }) {
  const t = week.time;
  const total = t.minutes.reduce((s, m) => s + m, 0);
  const onGoal = t.minutes.filter((m) => m >= t.goal).length;
  const ch = week.chapters;
  const so = week.solved;
  const solved = so.easy + so.medium + so.hard;
  const ac = week.accuracy;
  const acDiff = ac.value - ac.lastWeek;

  return (
    <section aria-labelledby="week-heading">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="week-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-fg">
          This week
        </h2>
        <Link href="/me/profile" className="text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg">
          Full stats
        </Link>
      </div>
      <dl className={compact ? "grid gap-3 sm:grid-cols-2" : "grid gap-3 sm:grid-cols-2 xl:grid-cols-4"}>
        <Cell
          icon={Clock01Icon}
          label="Time learned"
          value={fmtMinutes(total)}
          delta={<Delta value={fmtMinutes(total - t.lastWeek)} up={total >= t.lastWeek} />}
          caption={`${onGoal} of 7 days over your ${t.goal} min goal`}
          tone="var(--accent)"
        >
          <TimeChart />
        </Cell>
        <Cell
          icon={BookOpen01Icon}
          label="Chapters"
          value={String(ch.done)}
          unit={`/${ch.target}`}
          delta={<Delta value={String(ch.done - ch.lastWeek)} up={ch.done >= ch.lastWeek} />}
          caption={`${ch.target - ch.done} more to hit your weekly target`}
          tone="var(--accent)"
        >
          <ChaptersChart />
        </Cell>
        <Cell
          icon={CodeIcon}
          label="Problems solved"
          value={String(solved)}
          delta={<Delta value={String(solved - so.lastWeek)} up={solved >= so.lastWeek} />}
          caption={`${Math.round(((so.medium + so.hard) / solved) * 100)}% medium or harder, up from 38%`}
          tone="var(--accent)"
        >
          <SolvedChart />
        </Cell>
        <Cell
          icon={Target02Icon}
          label="Quiz accuracy"
          value={String(ac.value)}
          unit="%"
          delta={<Delta value={`${Math.abs(acDiff)} pts`} up={acDiff >= 0} />}
          caption={`${ac.weakest.topic} is the drag, at ${ac.weakest.score}%`}
          tone="var(--accent)"
        >
          <AccuracyChart />
        </Cell>
      </dl>
    </section>
  );
}
