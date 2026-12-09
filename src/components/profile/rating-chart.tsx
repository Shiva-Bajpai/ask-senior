"use client";

import Link from "next/link";
import { useRef, useState, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { Card } from "../card";
import { EmptyCard, IfNew } from "./fresh";
import { CONTEST_PROBLEMS, RATING_TIERS, ratingHistory, tierFor, tint } from "./data";
import { TierLadder } from "./tier-ladder";
import { TierMark } from "./tier-mark";

const W = 640;
const H = 236;
const PAD = { l: 42, r: 92, t: 14, b: 26 };
const LO = 1100;
const HI = 1900;
const TICKS = [1100, 1300, 1500, 1700, 1800, 1900];

type Range = "6m" | "all";

const fmt = (n: number) => n.toLocaleString("en-IN");

function RatingChartSample() {
  const svgRef = useRef<SVGSVGElement>(null);
  const [range, setRange] = useState<Range>("all");
  const [hover, setHover] = useState<number | null>(null);

  const all = ratingHistory;
  const data = range === "all" ? all : all.slice(-8);
  const last = all[all.length - 1];
  const prev = all[all.length - 2];
  const peak = Math.max(...all.map((d) => d.rating));
  const bestRank = Math.min(...all.map((d) => d.rank));
  const tier = tierFor(last.rating);
  const delta = last.rating - prev.rating;

  const x = (i: number) => PAD.l + (i / (data.length - 1)) * (W - PAD.l - PAD.r);
  const y = (r: number) => PAD.t + (1 - (r - LO) / (HI - LO)) * (H - PAD.t - PAD.b);

  const line = data.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(d.rating).toFixed(1)}`).join("");
  const area = `${line}L${x(data.length - 1)},${H - PAD.b}L${x(0)},${H - PAD.b}Z`;
  const peakIdx = data.findIndex((d) => d.rating === peak);
  const peakIsLast = peakIdx === data.length - 1;

  const onMove = (e: PointerEvent<SVGRectElement>) => {
    const box = svgRef.current?.getBoundingClientRect();
    if (!box) return;
    const px = ((e.clientX - box.left) / box.width) * W;
    const i = Math.round(((px - PAD.l) / (W - PAD.l - PAD.r)) * (data.length - 1));
    setHover(Math.max(0, Math.min(data.length - 1, i)));
  };

  const h = hover !== null ? data[hover] : null;
  const hDelta = hover !== null && hover > 0 ? data[hover].rating - data[hover - 1].rating : null;
  const bands = RATING_TIERS.map((t) => ({
    ...t,
    top: y(Math.min(t.to, HI)),
    bottom: y(Math.max(t.from, LO)),
  })).filter((b) => b.to > LO && b.from < HI);

  return (
    <Card
      title="Contest rating"
      subtitle="Rated Ask Senior contests"
      action={
        <div role="radiogroup" aria-label="Chart range" className="flex rounded-lg border border-line bg-subtle p-0.5">
          {(["6m", "all"] as const).map((r) => (
            <button
              key={r}
              type="button"
              role="radio"
              aria-checked={range === r}
              onClick={() => {
                setRange(r);
                setHover(null);
              }}
              className={cn(
                "h-6 rounded-md px-2.5 text-[12px] font-medium transition-colors",
                range === r ? "bg-panel text-fg shadow-raised" : "text-fg-subtle hover:text-fg",
              )}
            >
              {r === "6m" ? "Recent" : "All time"}
            </button>
          ))}
        </div>
      }
    >
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="text-[40px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-fg">{fmt(last.rating)}</span>
            <div className="flex flex-col items-start gap-1">
              <span
                className="inline-flex items-center gap-1.5 rounded-md px-1.5 py-0.5 text-[11.5px] font-semibold"
                style={{ background: tint(tier.color, 13), color: tier.ink }}
              >
                <span className="size-1.5 rounded-full" style={{ background: tier.color }} />
                {tier.name}
              </span>
              <span className={cn("text-[12.5px] font-medium tabular-nums", delta >= 0 ? "text-success" : "text-danger")}>
                <span aria-hidden="true">{delta >= 0 ? "↑" : "↓"}</span> {Math.abs(delta)}
                <span className="sr-only"> {delta >= 0 ? "up" : "down"}</span>
                <span className="font-normal text-fg-subtle"> last contest</span>
              </span>
            </div>
          </div>
        </div>
        <dl className="flex gap-6 text-[12.5px]">
          {[
            ["Peak", fmt(peak)],
            ["Best rank", `#${fmt(bestRank)}`],
            ["Contests", String(all.length)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-fg-subtle">{k}</dt>
              <dd className="mt-0.5 text-[16px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="relative mt-5">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${W} ${H}`}
          className="block h-auto w-full"
          role="img"
          aria-label={`Contest rating over ${data.length} contests, from ${data[0].rating} to ${last.rating}. Current tier ${tier.name}.`}
        >
          <defs>
            <linearGradient id="rating-wash" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" className="[stop-color:var(--accent)]" stopOpacity="0.14" />
              <stop offset="1" className="[stop-color:var(--accent)]" stopOpacity="0" />
            </linearGradient>
            <clipPath id="rating-plot">
              <rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} />
            </clipPath>
          </defs>

          {bands.map((b) => (
            <g key={b.name}>
              <rect
                x={PAD.l}
                y={b.top}
                width={W - PAD.l - PAD.r}
                height={b.bottom - b.top}
                className={b.name === "Specialist" ? "fill-transparent" : "fill-fg/[0.028]"}
              />
              <g transform={`translate(${W - PAD.r + 8} ${(b.top + b.bottom) / 2 - 5.5})`}>
                <TierMark tier={b} size={11} ghost={RATING_TIERS.findIndex((t) => t.name === b.name) > RATING_TIERS.indexOf(tier)} />
              </g>
              <text x={W - PAD.r + 24} y={(b.top + b.bottom) / 2 + 3.5} className="fill-fg-muted text-[10.5px] font-medium">
                {b.name}
              </text>
            </g>
          ))}

          {TICKS.map((t) => (
            <g key={t}>
              <line x1={PAD.l} x2={W - PAD.r} y1={y(t)} y2={y(t)} strokeWidth={1} className="stroke-line" />
              <text
                x={PAD.l - 8}
                y={y(t) + 3.5}
                textAnchor="end"
                className={cn("text-[10.5px] tabular-nums", t === 1800 ? "font-semibold" : "fill-fg-subtle")}
                style={t === 1800 ? { fill: RATING_TIERS[2].ink } : undefined}
              >
                {fmt(t)}
              </text>
            </g>
          ))}
          <line x1={PAD.l} x2={W - PAD.r} y1={y(1800)} y2={y(1800)} strokeWidth={1} strokeDasharray="3 3" style={{ stroke: tint(RATING_TIERS[2].color, 70) }} />

          {[0, Math.floor((data.length - 1) / 2), data.length - 1].map((i, idx) => (
            <text
              key={i}
              x={x(i)}
              y={H - 8}
              textAnchor={idx === 0 ? "start" : idx === 2 ? "end" : "middle"}
              className="fill-fg-subtle text-[10.5px]"
            >
              {data[i].date}
            </text>
          ))}

          <g clipPath="url(#rating-plot)">
            <path d={area} fill="url(#rating-wash)" />
          </g>
          <path d={line} fill="none" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="stroke-accent" />

          <g className="pointer-events-none">
            <circle cx={x(0)} cy={y(data[0].rating)} r={3.5} strokeWidth={2} className="fill-panel stroke-fg-subtle" />
            <text x={x(0) + 8} y={y(data[0].rating) + 15} className="fill-fg-muted text-[10.5px] font-medium tabular-nums">
              {range === "all" ? `Started in ${tierFor(data[0].rating).name}` : tierFor(data[0].rating).name} · {fmt(data[0].rating)}
            </text>
          </g>

          {!peakIsLast && peakIdx >= 0 && (
            <g className="pointer-events-none">
              <circle cx={x(peakIdx)} cy={y(peak)} r={4} strokeWidth={2} className="fill-accent stroke-panel" />
              <text x={x(peakIdx)} y={y(peak) - 10} textAnchor="middle" className="fill-fg-muted text-[10.5px] font-medium">
                Peak {fmt(peak)}
              </text>
            </g>
          )}

          {hover === null && (
            <circle cx={x(data.length - 1)} cy={y(last.rating)} r={5} strokeWidth={2} className="fill-accent stroke-panel" />
          )}

          {h && hover !== null && (
            <g className="pointer-events-none">
              <line x1={x(hover)} x2={x(hover)} y1={PAD.t} y2={H - PAD.b} strokeWidth={1} className="stroke-line-strong" />
              <circle cx={x(hover)} cy={y(h.rating)} r={5} strokeWidth={2} className="fill-accent stroke-panel" />
            </g>
          )}

          <rect
            x={PAD.l}
            y={PAD.t}
            width={W - PAD.l - PAD.r}
            height={H - PAD.t - PAD.b}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>

        {h && hover !== null && (
          <div
            role="tooltip"
            style={{ left: `${(x(hover) / W) * 100}%`, top: `${(y(h.rating) / H) * 100}%` }}
            className={cn(
              "pointer-events-none absolute z-10 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-line bg-elevated px-3 py-2 text-[12px] shadow-pop",
              hover > data.length - 4 ? "-translate-x-full" : hover < 3 ? "" : "-translate-x-1/2",
            )}
          >
            <p className="font-semibold text-fg">
              {h.contest} <span className="font-normal text-fg-subtle">· {h.date}</span>
            </p>
            <p className="mt-0.5 tabular-nums text-fg-muted">
              <span className="inline-flex items-center gap-1.5 font-semibold text-fg">
                <span className="size-1.5 rounded-full" style={{ background: tierFor(h.rating).color }} />
                {fmt(h.rating)}
              </span>
              {hDelta !== null && (
                <span className={hDelta >= 0 ? "text-success" : "text-danger"}>
                  {" "}
                  {hDelta >= 0 ? "↑" : "↓"} {Math.abs(hDelta)}
                </span>
              )}
              <span className="text-fg-subtle">
                {" "}
                · rank {fmt(h.rank)} · {h.solved}/{CONTEST_PROBLEMS} solved
              </span>
            </p>
          </div>
        )}
      </div>

      <TierLadder rating={last.rating} />

      <div className="mt-5">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-fg">Recent contests</h3>
          <Link href="/compete/contests" className="text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg">
            All contests
          </Link>
        </div>
        <table className="mt-2 w-full text-[13px]">
          <caption className="sr-only">Your last four contests</caption>
          <thead>
            <tr className="text-left text-[11.5px] text-fg-subtle">
              <th className="pb-1.5 font-medium">Contest</th>
              <th className="pb-1.5 text-right font-medium">Solved</th>
              <th className="pb-1.5 text-right font-medium">Rank</th>
              <th className="pb-1.5 text-right font-medium">Rating</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line border-t border-line">
            {all
              .slice(-4)
              .reverse()
              .map((d) => {
                const idx = all.indexOf(d);
                const dl = d.rating - all[idx - 1].rating;
                return (
                  <tr key={d.contest}>
                    <td className="py-2.5">
                      <span className="font-medium text-fg">{d.contest}</span>
                      <span className="block text-[11.5px] text-fg-subtle">{d.date}</span>
                    </td>
                    <td className="py-2.5 text-right">
                      <span className="inline-flex gap-[3px]" aria-label={`${d.solved} of ${CONTEST_PROBLEMS} solved`}>
                        {Array.from({ length: CONTEST_PROBLEMS }, (_, i) => (
                          <span key={i} className={cn("size-1.5 rounded-full", i < d.solved ? "bg-accent" : "bg-fg/12")} />
                        ))}
                      </span>
                    </td>
                    <td className="py-2.5 text-right tabular-nums text-fg-muted">#{fmt(d.rank)}</td>
                    <td className="py-2.5 text-right tabular-nums">
                      <span className="font-medium text-fg">{fmt(d.rating)}</span>
                      <span className={cn("ml-1.5 text-[12px] font-medium", dl >= 0 ? "text-success" : "text-danger")}>
                        {dl >= 0 ? "↑" : "↓"} {Math.abs(dl)}
                      </span>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>

      <div className="sr-only">
        <table>
        <caption>Full rating history</caption>
        <thead>
          <tr>
            <th>Contest</th>
            <th>Date</th>
            <th>Rating</th>
            <th>Rank</th>
            <th>Solved</th>
          </tr>
        </thead>
        <tbody>
          {all.map((d) => (
            <tr key={d.contest}>
              <td>{d.contest}</td>
              <td>{d.date}</td>
              <td>{d.rating}</td>
              <td>{d.rank}</td>
              <td>
                {d.solved} of {CONTEST_PROBLEMS}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </Card>
  );
}

export function RatingChart() {
  return (
    <IfNew empty={<EmptyCard art="chart" title="Contest rating" subtitle="Rated Ask Senior contests" message="You are unrated. Enter your first rated contest and your rating, rank and tier start here." cta={{ label: "See upcoming contests", href: "/compete/contests" }} />}>
      <RatingChartSample />
    </IfNew>
  );
}
