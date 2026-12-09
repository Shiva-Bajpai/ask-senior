"use client";

import { Notification03Icon, SquareLock02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { Card } from "../card";
import { ASSISTANT_NAME, Icon, SenMark } from "../ui";
import { LEVEL_FILL } from "./activity-heatmap";
import { DAY_NAMES, STUDY_WINDOW, buildStudyGrid } from "./data";
import { EmptyCard, IfNew } from "./fresh";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 20;
const TOP = 16;
const COLS = 24;
const ROWS = 7;
const W = LEFT + COLS * STEP - GAP;
const GRID_H = ROWS * STEP - GAP;
const H = TOP + GRID_H + 20;
const LEVELS = [1, 3, 5, 8];
const level = (v: number) => (v <= 0 ? 0 : LEVELS.filter((t) => v >= t).length);

const ACCURACY_TREND = [71, 73, 70, 75, 74, 77, 76, 78];
const WEEK_STARTS = ["Sep 14", "Sep 21", "Sep 28", "Oct 5", "Oct 12", "Oct 19", "Oct 26", "Nov 2"];
const GOAL = 80;
const LO = 64;
const HI = 84;
const Y_TICKS = [70, 80];

function AccuracyTrend() {
  const [hover, setHover] = useState<number | null>(null);
  const n = ACCURACY_TREND.length;
  const last = n - 1;
  const active = hover ?? last;
  const gain = ACCURACY_TREND[last] - ACCURACY_TREND[0];
  const toGoal = GOAL - ACCURACY_TREND[last];

  const px = (i: number) => (i / (n - 1)) * 100;
  const py = (v: number) => (1 - (v - LO) / (HI - LO)) * 100;
  const line = ACCURACY_TREND.map((v, i) => `${i ? "L" : "M"}${px(i).toFixed(2)},${py(v).toFixed(2)}`).join("");
  const area = `${line}L100,100L0,100Z`;
  const delta = hover !== null && hover > 0 ? ACCURACY_TREND[hover] - ACCURACY_TREND[hover - 1] : null;
  const weekLabel = (i: number) => (i === last ? "This week" : `Week of ${WEEK_STARTS[i]}`);

  return (
    <section aria-label="Accuracy trend" className="mt-4 flex flex-1 flex-col">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-[12px] font-medium text-fg-subtle">Accuracy, last 8 weeks</h3>
        <p className="text-[13px] tabular-nums text-fg">
          <span className="font-semibold">{ACCURACY_TREND[active]}%</span>
          <span className="ml-1.5 text-[12px] font-medium text-success">
            ↑ {gain} pts<span className="sr-only"> over eight weeks</span>
          </span>
        </p>
      </div>

      <div className="mt-3 flex min-h-[112px] flex-1">
        <div className="relative w-8 shrink-0" aria-hidden="true">
          {Y_TICKS.map((v) => (
            <span key={v} className="absolute right-2 -translate-y-1/2 text-[10px] tabular-nums text-fg-subtle" style={{ top: `${py(v)}%` }}>
              {v}%
            </span>
          ))}
        </div>

        <div className="relative flex-1" onMouseLeave={() => setHover(null)}>
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full overflow-visible"
            role="img"
            aria-label={`Weekly accuracy: ${ACCURACY_TREND.join(", ")} percent. Goal ${GOAL} percent.`}
          >
            <defs>
              <linearGradient id="trend-wash" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" className="[stop-color:var(--accent)]" stopOpacity="0.16" />
                <stop offset="1" className="[stop-color:var(--accent)]" stopOpacity="0" />
              </linearGradient>
            </defs>
            {Y_TICKS.filter((v) => v !== GOAL).map((v) => (
              <line key={v} x1="0" x2="100" y1={py(v)} y2={py(v)} strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-line" />
            ))}
            <line x1="0" x2="100" y1="100" y2="100" strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-line" />
            <line x1="0" x2="100" y1={py(GOAL)} y2={py(GOAL)} strokeWidth={1} strokeDasharray="3 3" vectorEffect="non-scaling-stroke" className="stroke-accent/60" />
            <path d={area} fill="url(#trend-wash)" />
            <path d={line} fill="none" strokeWidth={2} vectorEffect="non-scaling-stroke" strokeLinejoin="round" strokeLinecap="round" className="stroke-accent" />
            {hover !== null && (
              <line x1={px(hover)} x2={px(hover)} y1="0" y2="100" strokeWidth={1} vectorEffect="non-scaling-stroke" className="stroke-line-strong" />
            )}
          </svg>

          <span
            className="pointer-events-none absolute left-0 -translate-y-full pb-0.5 text-[10px] font-medium text-accent-fg"
            style={{ top: `${py(GOAL)}%` }}
          >
            Goal {GOAL}%{hover === null && toGoal > 0 && <span className="font-normal text-fg-subtle"> · {toGoal} pts away</span>}
          </span>

          <span
            aria-hidden="true"
            className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-panel"
            style={{ left: `${px(active)}%`, top: `${py(ACCURACY_TREND[active])}%` }}
          />

          {ACCURACY_TREND.map((_, i) => (
            <span
              key={i}
              className="absolute inset-y-0"
              style={{ left: `${px(i) - 50 / (n - 1)}%`, width: `${100 / (n - 1)}%` }}
              onMouseEnter={() => setHover(i)}
            />
          ))}

          {hover !== null && (
            <div
              role="tooltip"
              style={{ left: `${px(hover)}%`, top: `${py(ACCURACY_TREND[hover])}%` }}
              className={cn(
                "pointer-events-none absolute z-10 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-[12px] shadow-pop",
                hover > n - 3 ? "-translate-x-full" : hover < 2 ? "" : "-translate-x-1/2",
              )}
            >
              <span className="text-fg-subtle">{weekLabel(hover)} · </span>
              <span className="font-semibold text-fg">{ACCURACY_TREND[hover]}%</span>
              {delta !== null && (
                <span className={cn("ml-1 font-medium", delta >= 0 ? "text-success" : "text-danger")}>
                  {delta >= 0 ? "↑" : "↓"} {Math.abs(delta)}
                </span>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="mt-1.5 flex justify-between pl-8 text-[10.5px] text-fg-subtle" aria-hidden="true">
        <span>{WEEK_STARTS[0]}</span>
        <span>{WEEK_STARTS[3]}</span>
        <span>This week</span>
      </div>
    </section>
  );
}

const hourLabel = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h < 12 ? "am" : "pm"}`;

function StudyPatternsSample() {
  const grid = useMemo(() => buildStudyGrid(), []);
  const [hover, setHover] = useState<{ d: number; h: number } | null>(null);
  const [reminder, setReminder] = useState(false);

  const dayTotals = grid.map((row) => row.reduce((s, v) => s + v, 0));
  const hourTotals = Array.from({ length: COLS }, (_, h) => grid.reduce((s, row) => s + row[h], 0));
  const bestDay = DAY_NAMES[dayTotals.indexOf(Math.max(...dayTotals))];
  const bestHour = hourTotals.indexOf(Math.max(...hourTotals));
  const total = dayTotals.reduce((s, v) => s + v, 0);

  const wx = LEFT + STUDY_WINDOW.from * STEP - 4;
  const ww = (STUDY_WINDOW.to - STUDY_WINDOW.from + 1) * STEP - GAP + 8;
  const hovered = hover ? grid[hover.d][hover.h] : null;

  return (
    <Card
      title="Your study patterns"
      subtitle="When you practise, last 30 days"
      fill
      action={
        <span className="inline-flex items-center gap-1 rounded-md border border-line px-2 py-0.5 text-[11px] font-medium text-fg-subtle">
          <Icon icon={SquareLock02Icon} size={11} />
          Only you
        </span>
      }
    >
      <div>
        <p className="text-[12.5px] text-fg-subtle">Your sharpest window</p>
        <p className="mt-1 flex items-baseline gap-2.5">
          <span className="text-[30px] font-semibold leading-none tracking-[-0.035em] tabular-nums text-fg">{STUDY_WINDOW.label}</span>
          <span className="text-[13px] font-medium text-success">↑ {STUDY_WINDOW.boost}% more accurate</span>
        </p>
      </div>

      <div className="relative mt-5">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Practice sessions by weekday and hour over 30 days. Busiest on ${bestDay}, peaking around ${hourLabel(bestHour)}. Sharpest window ${STUDY_WINDOW.label}.`}
          onMouseLeave={() => setHover(null)}
        >
          {[0, 6, 12, 18].map((h) => (
            <text key={h} x={LEFT + h * STEP} y={9} className="fill-fg-subtle text-[9px]">
              {hourLabel(h)}
            </text>
          ))}
          {DAY_NAMES.map((n, d) => (
            <text key={n} x={0} y={TOP + d * STEP + 9} className="fill-fg-subtle text-[9px]">
              {n[0]}
            </text>
          ))}

          {grid.map((row, d) =>
            row.map((v, h) => (
              <rect
                key={`${d}-${h}`}
                x={LEFT + h * STEP}
                y={TOP + d * STEP}
                width={CELL}
                height={CELL}
                rx={2.5}
                className={cn(LEVEL_FILL[level(v)], "transition-opacity", hover && !(hover.d === d && hover.h === h) && "opacity-70")}
                onMouseEnter={() => setHover({ d, h })}
              />
            )),
          )}

          <rect x={wx} y={TOP - 4} width={ww} height={GRID_H + 8} rx={6} fill="none" strokeWidth={1.5} className="pointer-events-none stroke-accent" />
          <text x={wx + ww / 2} y={TOP + GRID_H + 17} textAnchor="middle" className="fill-accent-fg text-[9.5px] font-semibold">
            {STUDY_WINDOW.label}
          </text>

          {hover && (
            <rect
              x={LEFT + hover.h * STEP - 1}
              y={TOP + hover.d * STEP - 1}
              width={CELL + 2}
              height={CELL + 2}
              rx={3.5}
              fill="none"
              strokeWidth={1.5}
              className="pointer-events-none stroke-fg"
            />
          )}
        </svg>

        {hover && hovered !== null && (
          <div
            role="tooltip"
            style={{
              left: `${((LEFT + hover.h * STEP + CELL / 2) / W) * 100}%`,
              top: `${((TOP + hover.d * STEP) / H) * 100}%`,
            }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-[12px] shadow-pop"
          >
            <span className="font-semibold text-fg">
              {hovered} session{hovered === 1 ? "" : "s"}
            </span>
            <span className="text-fg-subtle">
              {" "}
              · {DAY_NAMES[hover.d].slice(0, 3)}, {hourLabel(hover.h)}
            </span>
          </div>
        )}
      </div>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-line rounded-xl border border-line">
        {[
          ["Best day", bestDay.slice(0, 3)],
          ["Best hour", hourLabel(bestHour)],
          ["Sessions", String(total)],
        ].map(([k, v]) => (
          <div key={k} className="px-3 py-2.5">
            <dt className="text-[11.5px] text-fg-subtle">{k}</dt>
            <dd className="mt-0.5 text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{v}</dd>
          </div>
        ))}
      </dl>

      <AccuracyTrend />

      <div className="mt-4 flex items-center gap-3 rounded-xl border border-line bg-subtle px-3.5 py-3">
        <SenMark size={22} />
        <p className="min-w-0 flex-1 text-[12.5px] leading-snug text-fg-muted">
          <span className="font-semibold text-fg">{ASSISTANT_NAME} saves hard problems for this window.</span> Get a nudge at 8:45 pm.
        </p>
        <button
          type="button"
          role="switch"
          aria-checked={reminder}
          onClick={() => setReminder((r) => !r)}
          className={cn(
            "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] font-medium transition-colors",
            reminder ? "border-transparent bg-fg text-panel" : "border-line-strong bg-panel text-fg hover:border-fg-subtle",
          )}
        >
          <Icon icon={reminder ? Tick02Icon : Notification03Icon} size={14} strokeWidth={reminder ? 2.4 : 1.7} />
          {reminder ? "Reminder on" : "Remind me"}
        </button>
      </div>
    </Card>
  );
}

export function StudyPatternsCard() {
  return (
    <IfNew empty={<EmptyCard art="clock" title="Study patterns" subtitle="When you learn best" message="Sen needs a week or two of sessions before it can tell when you focus best. Come back after a few days of study." />}>
      <StudyPatternsSample />
    </IfNew>
  );
}
