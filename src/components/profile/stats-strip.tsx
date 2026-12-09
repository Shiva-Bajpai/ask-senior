"use client";

import { Building03Icon, Clock01Icon, CodeIcon, Target02Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import type { ReactNode } from "react";
import { Icon } from "../ui";
import { accuracyStat, collegeStat, learningWeeks, solvedBreakdown } from "./data";

const fmt = (n: number) => n.toLocaleString("en-IN");

function Delta({ children, up = true }: { children: ReactNode; up?: boolean }) {
  return (
    <span className={cn("text-[12.5px] font-medium tabular-nums", up ? "text-success" : "text-danger")}>
      <span aria-hidden="true">{up ? "↑" : "↓"}</span> {children}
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
  className,
}: {
  icon: IconSvgElement;
  label: string;
  value: string;
  unit?: string;
  delta?: ReactNode;
  caption: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex min-w-0 flex-col px-5 pb-4 pt-4", className)}>
      <dt className="flex items-center gap-2 text-[12.5px] text-fg-subtle">
        <span className="grid size-6 place-items-center rounded-md border border-line bg-subtle text-fg-muted">
          <Icon icon={icon} size={14} />
        </span>
        {label}
      </dt>
      <dd className="mt-2 flex items-baseline gap-2.5">
        <span className="text-[28px] font-semibold leading-none tracking-[-0.035em] tabular-nums text-fg">
          {value}
          {unit && <span className="ml-0.5 text-[15px] font-medium tracking-normal text-fg-subtle">{unit}</span>}
        </span>
        {delta}
      </dd>
      <dd className="mt-4 h-7">{children}</dd>
      <dd className="mt-2.5 text-[12px] leading-snug text-fg-subtle">{caption}</dd>
    </div>
  );
}

function SolvedChart() {
  const { easy, medium, hard } = solvedBreakdown;
  const total = easy + medium + hard;
  const parts = [
    { n: easy, cls: "bg-fg/15", label: "easy" },
    { n: medium, cls: "bg-fg/45", label: "medium" },
    { n: hard, cls: "bg-fg", label: "hard" },
  ];
  return (
    <div className="flex h-full flex-col justify-end gap-1.5">
      <div className="flex h-1 gap-[3px]" role="img" aria-label={`${easy} easy, ${medium} medium, ${hard} hard`}>
        {parts.map((p) => (
          <span key={p.label} className={cn("rounded-full", p.cls)} style={{ width: `${(p.n / total) * 100}%` }} />
        ))}
      </div>
      <p className="flex gap-3 text-[11px] tabular-nums text-fg-subtle" aria-hidden="true">
        {parts.map((p) => (
          <span key={p.label} className="inline-flex items-center gap-1">
            <span className={cn("size-1.5 rounded-full", p.cls)} />
            {p.n} {p.label}
          </span>
        ))}
      </p>
    </div>
  );
}

function HoursChart() {
  const { bars } = learningWeeks;
  const max = Math.max(...bars);
  return (
    <div className="flex h-full items-end gap-[5px]" role="img" aria-label={`Weekly hours, last ${bars.length} weeks: ${bars.join(", ")}`}>
      {bars.map((v, i) => (
        <span key={i} title={`${v}h`} className="flex h-full flex-1 items-end justify-center">
          <span
            className={cn("w-2 rounded-t-full rounded-b-[1px]", i === bars.length - 1 ? "bg-accent" : "bg-fg/[0.16]")}
            style={{ height: `${Math.max(12, (v / max) * 100)}%` }}
          />
        </span>
      ))}
    </div>
  );
}

function AccuracyChart() {
  const { days } = accuracyStat;
  const W = 200;
  const H = 28;
  const lo = Math.min(...days) - 2;
  const hi = Math.max(...days) + 2;
  const x = (i: number) => (i / (days.length - 1)) * W;
  const y = (v: number) => (1 - (v - lo) / (hi - lo)) * H;
  const line = days.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join("");
  const last = days.length - 1;
  return (
    <div className="relative h-full">
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="block h-full w-full overflow-visible" role="img" aria-label={`Accuracy by day: ${days.join(", ")} percent`}>
        <path d={line} fill="none" strokeWidth={1.5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" className="stroke-fg/30" />
      </svg>
      <span
        aria-hidden="true"
        className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-[3px] ring-panel"
        style={{ left: `${(x(last) / W) * 100}%`, top: `${(y(days[last]) / H) * 100}%` }}
      />
    </div>
  );
}

function PercentileChart({ pct }: { pct: number }) {
  return (
    <div className="flex h-full flex-col justify-end">
      <div className="relative h-1 rounded-full bg-fg/[0.1]" role="img" aria-label={`Ahead of ${Math.round(pct)} percent of the college`}>
        <div className="h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
        <span className="absolute top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-[3px] ring-panel" style={{ left: `${pct}%` }} />
      </div>
      <p className="mt-2 flex justify-between text-[11px] tabular-nums text-fg-subtle" aria-hidden="true">
        <span>Last</span>
        <span>#1</span>
      </p>
    </div>
  );
}

function Flat() {
  return <span className="block h-1 w-full self-end rounded-full bg-fg/[0.1]" aria-hidden="true" />;
}

function FreshStrip() {
  const cells: { icon: IconSvgElement; label: string; value: string; unit?: string; caption: string }[] = [
    { icon: CodeIcon, label: "Problems solved", value: "0", caption: "Solve your first problem to start counting" },
    { icon: Clock01Icon, label: "Learning hours", value: "0", unit: "h", caption: "Your first session starts this chart" },
    { icon: Target02Icon, label: "Quiz accuracy", value: "–", caption: "Appears after your first quiz" },
    { icon: Building03Icon, label: "College rank", value: "–", caption: "Ranked once you earn some XP" },
  ];
  return (
    <section aria-label="Headline stats">
      <dl className="grid overflow-hidden rounded-2xl border border-line bg-panel sm:grid-cols-2 xl:grid-cols-4">
        {cells.map((c, i) => (
          <Cell key={c.label} icon={c.icon} label={c.label} value={c.value} unit={c.unit} caption={c.caption} className={cn(i > 0 && "border-t border-line sm:border-l sm:border-t-0", i === 2 && "sm:border-t xl:border-t-0", i === 1 && "sm:border-t-0")}>
            <Flat />
          </Cell>
        ))}
      </dl>
    </section>
  );
}

export function StatsStrip() {
  const isNew = useIsNew();
  return isNew ? <FreshStrip /> : <SampleStrip />;
}

function SampleStrip() {
  const solved = solvedBreakdown.easy + solvedBreakdown.medium + solvedBreakdown.hard;
  const accDiff = accuracyStat.value - accuracyStat.lastMonth;
  const percentile = (1 - (collegeStat.rank - 1) / collegeStat.of) * 100;
  const topPct = Math.max(1, Math.ceil((collegeStat.rank / collegeStat.of) * 100));

  return (
    <section aria-label="Headline stats">
      <dl className="grid overflow-hidden rounded-2xl border border-line bg-panel sm:grid-cols-2 xl:grid-cols-4">
        <Cell
          icon={CodeIcon}
          label="Problems solved"
          value={String(solved)}
          delta={<Delta>{solvedBreakdown.week} this week</Delta>}
          caption={`${Math.round(((solvedBreakdown.medium + solvedBreakdown.hard) / solved) * 100)}% medium or harder`}
        >
          <SolvedChart />
        </Cell>
        <Cell
          icon={Clock01Icon}
          label="Learning hours"
          value={String(learningWeeks.hours)}
          unit="h"
          delta={<Delta>{learningWeeks.week}h this week</Delta>}
          caption="Your best week so far"
          className="border-t border-line sm:border-l sm:border-t-0"
        >
          <HoursChart />
        </Cell>
        <Cell
          icon={Target02Icon}
          label="Quiz accuracy"
          value={String(accuracyStat.value)}
          unit="%"
          delta={<Delta up={accDiff >= 0}>{Math.abs(accDiff)} pts</Delta>}
          caption="Last 30 days, all topics"
          className="border-t border-line sm:border-l xl:border-t-0"
        >
          <AccuracyChart />
        </Cell>
        <Cell
          icon={Building03Icon}
          label="College rank"
          value={`#${collegeStat.rank}`}
          unit={`of ${fmt(collegeStat.of)}`}
          delta={undefined}
          caption={`Top ${topPct}% at Lakeshore Institute`}
          className="border-t border-line sm:border-l xl:border-t-0"
        >
          <PercentileChart pct={percentile} />
        </Cell>
      </dl>
    </section>
  );
}
