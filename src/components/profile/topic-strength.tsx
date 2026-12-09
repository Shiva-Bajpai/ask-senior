"use client";

import { ArrowRight01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { Card } from "../card";
import { Icon } from "../ui";
import { levelFor, topics } from "./data";
import { EmptyCard, IfNew } from "./fresh";

const W = 400;
const H = 318;
const CX = 200;
const CY = 158;
const R = 94;
const LABEL_R = 112;
const RINGS = [25, 50, 75, 100];

const angle = (i: number) => ((-90 + (360 / topics.length) * i) * Math.PI) / 180;
const point = (i: number, value: number, r = R) => ({
  x: CX + r * (value / 100) * Math.cos(angle(i)),
  y: CY + r * (value / 100) * Math.sin(angle(i)),
});
const ring = (value: number) =>
  topics.map((_, i) => `${i ? "L" : "M"}${point(i, value).x.toFixed(1)},${point(i, value).y.toFixed(1)}`).join("") + "Z";
const shape = (key: "score" | "prev") =>
  topics.map((t, i) => `${i ? "L" : "M"}${point(i, t[key]).x.toFixed(1)},${point(i, t[key]).y.toFixed(1)}`).join("") + "Z";

function Delta({ now, prev }: { now: number; prev: number }) {
  const d = now - prev;
  if (d === 0) return <span className="text-[10.5px] tabular-nums text-fg-subtle">–</span>;
  return (
    <span className={cn("text-[10.5px] font-medium tabular-nums", d > 0 ? "text-success" : "text-danger")}>
      <span aria-hidden="true">{d > 0 ? "↑" : "↓"}</span> {Math.abs(d)}
      <span className="sr-only"> {d > 0 ? "up" : "down"} since last month</span>
    </span>
  );
}

function TopicChip({ index, active, onHover }: { index: number; active: boolean; onHover: (i: number | null) => void }) {
  const t = topics[index];
  return (
    <li
      onMouseEnter={() => onHover(index)}
      onMouseLeave={() => onHover(null)}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-1 transition-colors",
        active ? "border-line-strong bg-subtle" : "border-line bg-panel",
      )}
    >
      <span className="text-[12px] text-fg">{t.name}</span>
      <span className="text-[12px] font-semibold tabular-nums text-fg">{t.score}</span>
      <Delta now={t.score} prev={t.prev} />
    </li>
  );
}

function TopicStrengthSample() {
  const [hover, setHover] = useState<number | null>(null);
  const order = topics.map((_, i) => i).sort((a, b) => topics[b].score - topics[a].score);
  const strongest = order.slice(0, 3);
  const weakest = order.slice(-3).reverse();
  const focus = topics[weakest[0]];
  const avg = Math.round(topics.reduce((s, t) => s + t.score, 0) / topics.length);
  const prevAvg = Math.round(topics.reduce((s, t) => s + t.prev, 0) / topics.length);
  const h = hover !== null ? topics[hover] : null;

  return (
    <Card
      title="Topic strength"
      subtitle={
        <>
          Overall <span className="font-semibold tabular-nums text-fg">{avg}</span>
          <span className="tabular-nums text-success"> ↑ {avg - prevAvg}</span> this month
        </>
      }
      action={
        <ul className="flex items-center gap-3 text-[11.5px] text-fg-subtle" aria-label="Legend">
          <li className="flex items-center gap-1.5">
            <span className="h-[2px] w-3.5 rounded-full bg-accent" />
            Now
          </li>
          <li className="flex items-center gap-1.5">
            <span className="w-3.5 border-t border-dashed border-fg-subtle" />
            30 days ago
          </li>
        </ul>
      }
    >
      <div className="relative mx-auto max-w-[400px]">
        <svg viewBox={`0 0 ${W} ${H}`} className="block h-auto w-full" role="img" aria-label={`Radar of ${topics.length} topic scores. Strongest ${topics[order[0]].name}, weakest ${focus.name}.`}>
          <defs>
            <radialGradient id="radar-fill" cx="50%" cy="50%" r="50%">
              <stop offset="0" className="[stop-color:var(--accent)]" stopOpacity="0.1" />
              <stop offset="1" className="[stop-color:var(--accent)]" stopOpacity="0.22" />
            </radialGradient>
          </defs>

          {RINGS.map((v) => (
            <path key={v} d={ring(v)} fill="none" strokeWidth={1} className={v === 100 ? "stroke-line-strong" : "stroke-line"} />
          ))}
          {topics.map((_, i) => (
            <line key={i} x1={CX} y1={CY} x2={point(i, 100).x} y2={point(i, 100).y} strokeWidth={1} className="stroke-line" />
          ))}
          {[50].map((v) => (
            <text key={v} x={CX + 4} y={CY - R * (v / 100) + 11} className="fill-fg-subtle text-[9px] tabular-nums">
              {v}
            </text>
          ))}

          <path d={shape("prev")} fill="none" strokeWidth={1.25} strokeDasharray="3 3" strokeLinejoin="round" className="stroke-fg-subtle" />
          <path d={shape("score")} fill="url(#radar-fill)" strokeWidth={2} strokeLinejoin="round" className="stroke-accent" />

          {topics.map((t, i) => {
            const p = point(i, t.score);
            const lx = CX + LABEL_R * Math.cos(angle(i));
            const ly = CY + LABEL_R * Math.sin(angle(i));
            const c = Math.cos(angle(i));
            const sn = Math.sin(angle(i));
            const anchor = c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
            const nameY = sn < -0.3 ? ly - 14 : sn > 0.3 ? ly + 9 : ly - 2;
            const scoreY = nameY + 13;
            const on = hover === i;
            return (
              <g key={t.name}>
                <circle cx={p.x} cy={p.y} r={on ? 6 : 4.5} strokeWidth={2} className="fill-accent stroke-panel transition-all" />
                <text x={lx} y={nameY} textAnchor={anchor} className={cn("text-[11px] font-medium", on ? "fill-fg" : "fill-fg-muted")}>
                  {t.short}
                </text>
                <text x={lx} y={scoreY} textAnchor={anchor} className="fill-fg text-[12px] font-semibold tabular-nums">
                  {t.score}
                </text>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={18}
                  fill="transparent"
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(null)}
                />
              </g>
            );
          })}
        </svg>

        {h && hover !== null && (
          <div
            role="tooltip"
            style={{ left: `${(point(hover, h.score).x / W) * 100}%`, top: `${(point(hover, h.score).y / H) * 100}%` }}
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-[calc(100%+12px)] whitespace-nowrap rounded-lg border border-line bg-elevated px-3 py-2 text-[12px] shadow-pop"
          >
            <p className="font-semibold text-fg">{h.name}</p>
            <p className="mt-0.5 tabular-nums text-fg-muted">
              {h.score} · {levelFor(h.score)} <span className="text-fg-subtle">· was {h.prev}</span>
            </p>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-col gap-3">
        <section aria-labelledby="strongest-heading">
          <h3 id="strongest-heading" className="mb-2 text-[11.5px] font-medium uppercase tracking-[0.06em] text-fg-subtle">
            Strongest
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {strongest.map((i) => (
              <TopicChip key={i} index={i} active={hover === i} onHover={setHover} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="weakest-heading">
          <h3 id="weakest-heading" className="mb-2 text-[11.5px] font-medium uppercase tracking-[0.06em] text-fg-subtle">
            Needs work
          </h3>
          <ul className="flex flex-wrap gap-1.5">
            {weakest.map((i) => (
              <TopicChip key={i} index={i} active={hover === i} onHover={setHover} />
            ))}
          </ul>
        </section>
      </div>

      <Link
        href="/learn/roadmaps"
        className="group mt-4 flex items-center gap-3 rounded-xl border border-line bg-subtle px-3.5 py-3 transition-colors hover:border-line-strong"
      >
        <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-fg-muted">
          <span className="font-semibold text-fg">Focus next: {focus.name}.</span> Sen suggests memoisation on grids, 5 minutes a day.
        </span>
        <Icon icon={ArrowRight01Icon} size={15} className="shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5" />
      </Link>

      <div className="sr-only">
        <table>
        <caption>Topic scores, now and 30 days ago</caption>
        <thead>
          <tr>
            <th>Topic</th>
            <th>Now</th>
            <th>30 days ago</th>
            <th>Level</th>
          </tr>
        </thead>
        <tbody>
          {topics.map((t) => (
            <tr key={t.name}>
              <td>{t.name}</td>
              <td>{t.score}</td>
              <td>{t.prev}</td>
              <td>{levelFor(t.score)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </Card>
  );
}

export function TopicStrengthCard() {
  return (
    <IfNew empty={<EmptyCard art="radar" title="Topic strength" subtitle="Scored from the problems and quizzes you finish" message="Nothing to score yet. Solve a few problems or take a quiz and Sen maps your strong and weak topics here." cta={{ label: "Try a problem", href: "/practice/problems" }} />}>
      <TopicStrengthSample />
    </IfNew>
  );
}
