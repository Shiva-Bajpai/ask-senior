"use client";

import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { Card } from "../card";
import { HEAT_MODES, WEEKS, buildActivity, type HeatMode } from "./data";

const CELL = 11;
const GAP = 3;
const STEP = CELL + GAP;
const LEFT = 28;
const TOP = 18;
const W = LEFT + WEEKS * STEP - GAP;
const H = TOP + 7 * STEP - GAP;

export const LEVEL_FILL = [
  "fill-subtle",
  "fill-[#c7ebff] dark:fill-[#0c3047]",
  "fill-[#7dd0ff] dark:fill-[#0b5680]",
  "fill-[#18a6f5] dark:fill-[#108bd0]",
  "fill-[#0071b8] dark:fill-[#5cc4ff]",
];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const dateFmt = new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function ActivityHeatmap() {
  const [mode, setMode] = useState<HeatMode>("learning");
  const [hover, setHover] = useState<number | null>(null);
  const config = HEAT_MODES.find((m) => m.id === mode)!;
  const isNew = useIsNew();
  const days = useMemo(() => (isNew ? buildActivity(mode).map((d) => ({ ...d, value: 0 })) : buildActivity(mode)), [mode, isNew]);

  const level = (v: number) => (v <= 0 ? 0 : config.levels.filter((t) => v >= t).length);
  const active = days.filter((d) => d.value > 0).length;
  const total = days.reduce((s, d) => s + d.value, 0);
  const summary =
    mode === "learning"
      ? `${Math.round(total / 60)} hours learned`
      : mode === "practice"
        ? `${total} problems solved`
        : `${total} contests entered`;

  const monthLabels: { x: number; label: string }[] = [];
  for (let w = 0; w < WEEKS; w++) {
    const d = days[w * 7].date;
    const prev = w > 0 ? days[(w - 1) * 7].date : null;
    if (!prev || prev.getUTCMonth() !== d.getUTCMonth()) {
      if (w < WEEKS - 2) monthLabels.push({ x: LEFT + w * STEP, label: MONTHS[d.getUTCMonth()] });
    }
  }

  const hovered = hover !== null ? days[hover] : null;
  const hx = hover !== null ? LEFT + Math.floor(hover / 7) * STEP + CELL / 2 : 0;
  const hy = hover !== null ? TOP + (hover % 7) * STEP : 0;

  return (
    <Card
      title="Activity"
      subtitle={`${active} active days in the last year · ${summary}`}
      action={
        <div role="radiogroup" aria-label="Activity type" className="flex rounded-lg border border-line bg-subtle p-0.5">
          {HEAT_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="radio"
              aria-checked={mode === m.id}
              onClick={() => {
                setMode(m.id);
                setHover(null);
              }}
              className={cn(
                "h-6 rounded-md px-2.5 text-[12px] font-medium transition-colors",
                mode === m.id ? "bg-panel text-fg shadow-raised" : "text-fg-subtle hover:text-fg",
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      }
    >
      <div className="thin-scroll -mx-1 overflow-x-auto px-1 pb-1">
        <div className="relative min-w-[640px]">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            className="block h-auto w-full"
            role="img"
            aria-label={`${config.label} activity heatmap: ${active} active days, ${summary}.`}
            onMouseLeave={() => setHover(null)}
          >
            {monthLabels.map((m) => (
              <text key={m.x} x={m.x} y={10} className="fill-fg-subtle text-[9px]">
                {m.label}
              </text>
            ))}
            {[
              ["Mon", 1],
              ["Wed", 3],
              ["Fri", 5],
            ].map(([label, row]) => (
              <text key={label} x={0} y={TOP + (row as number) * STEP + 8.5} className="fill-fg-subtle text-[9px]">
                {label}
              </text>
            ))}
            {days.map((d, i) =>
              d.future ? null : (
                <rect
                  key={i}
                  x={LEFT + Math.floor(i / 7) * STEP}
                  y={TOP + (i % 7) * STEP}
                  width={CELL}
                  height={CELL}
                  rx={2.5}
                  className={cn(
                    LEVEL_FILL[level(d.value)],
                    "transition-opacity",
                    hover !== null && hover !== i && "opacity-60",
                  )}
                  onMouseEnter={() => setHover(i)}
                />
              ),
            )}
            {hover !== null && (
              <rect
                x={LEFT + Math.floor(hover / 7) * STEP - 1}
                y={TOP + (hover % 7) * STEP - 1}
                width={CELL + 2}
                height={CELL + 2}
                rx={3.5}
                fill="none"
                strokeWidth={1.5}
                className="pointer-events-none stroke-fg"
              />
            )}
          </svg>

          {hovered && (
            <div
              role="tooltip"
              style={{ left: `${(hx / W) * 100}%`, top: `${(hy / H) * 100}%` }}
              className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+8px)] whitespace-nowrap rounded-lg border border-line bg-elevated px-2.5 py-1.5 text-[12px] shadow-pop"
            >
              <span className="font-semibold text-fg">{hovered.value ? config.unit(hovered.value) : "No activity"}</span>
              <span className="text-fg-subtle"> · {dateFmt.format(hovered.date)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-[12px] text-fg-subtle">
        <span>Current streak {12} days · best 41</span>
        <span className="flex items-center gap-1.5" aria-hidden="true">
          Less
          {LEVEL_FILL.map((f) => (
            <svg key={f} width="11" height="11" viewBox="0 0 11 11">
              <rect width="11" height="11" rx="2.5" className={f} />
            </svg>
          ))}
          More
        </span>
      </div>
    </Card>
  );
}
