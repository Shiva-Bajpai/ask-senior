"use client";

import { PauseIcon, PlayIcon, RefreshIcon } from "@hugeicons/core-free-icons";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "../ui";

export function VizFrame({ title, hint, children, foot }: { title: string; hint: string; children: ReactNode; foot?: ReactNode }) {
  return (
    <figure className="my-6 overflow-hidden rounded-2xl border border-line bg-subtle/60">
      <figcaption className="flex items-center justify-between gap-3 border-b border-line px-4 py-2.5">
        <span className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
          <span className="size-1.5 rounded-full bg-accent" />
          {title}
        </span>
        <span className="text-[12px] text-fg-subtle">{hint}</span>
      </figcaption>
      <div className="p-4 sm:p-5">{children}</div>
      {foot && <div className="border-t border-line bg-panel px-4 py-3 text-[13.5px] leading-relaxed text-fg-muted">{foot}</div>}
    </figure>
  );
}

const ctl =
  "inline-flex h-8 items-center gap-1.5 rounded-lg border border-line bg-panel px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg disabled:opacity-40 disabled:hover:border-line disabled:hover:text-fg-muted";

/* ───────────────────────── Big-O growth ───────────────────────── */

const SIZES = [10, 100, 1_000, 10_000, 100_000, 1_000_000];
const CURVES = [
  { name: "O(1)", f: () => 1, tone: "bg-success" },
  { name: "O(log n)", f: (n: number) => Math.log2(n), tone: "bg-accent" },
  { name: "O(n)", f: (n: number) => n, tone: "bg-tier-expert" },
  { name: "O(n log n)", f: (n: number) => n * Math.log2(n), tone: "bg-tier-master" },
  { name: "O(n²)", f: (n: number) => n * n, tone: "bg-danger" },
];

function fmtCount(v: number) {
  if (v < 1000) return Math.round(v).toLocaleString("en-IN");
  const units = [
    [1e12, "trillion"],
    [1e9, "billion"],
    [1e6, "million"],
    [1e3, "thousand"],
  ] as const;
  for (const [u, n] of units) if (v >= u) return `${+(v / u).toFixed(v / u < 10 ? 1 : 0)} ${n}`;
  return String(v);
}

function fmtTime(ops: number) {
  const s = ops / 1e9; // a billion simple steps per second
  if (s < 1e-6) return "instant";
  if (s < 1e-3) return `${Math.round(s * 1e6)} µs`;
  if (s < 1) return `${Math.round(s * 1e3)} ms`;
  if (s < 60) return `${s.toFixed(1)} s`;
  if (s < 3600) return `${Math.round(s / 60)} min`;
  return `${(s / 3600).toFixed(1)} hr`;
}

export function BigOViz() {
  const [i, setI] = useState(2);
  const n = SIZES[i];
  const max = Math.log10(n * n + 1);
  return (
    <VizFrame
      title="Growth lab"
      hint="Drag the input size"
      foot={
        <>
          At <b className="font-semibold text-fg">{n.toLocaleString("en-IN")}</b> items, the O(n²) approach needs{" "}
          <b className="font-semibold text-fg">{fmtTime(n * n)}</b>; O(n log n) needs{" "}
          <b className="font-semibold text-fg">{fmtTime(n * Math.log2(n))}</b>. <span className="text-fg-subtle">(Assumes a billion simple steps per second.)</span>
        </>
      }
    >
      <div className="flex items-center gap-4">
        <label htmlFor="bigo-n" className="shrink-0 text-[13px] font-medium text-fg">
          n = <span className="tabular-nums">{n.toLocaleString("en-IN")}</span>
        </label>
        <input
          id="bigo-n"
          type="range"
          min={0}
          max={SIZES.length - 1}
          value={i}
          onChange={(e) => setI(+e.target.value)}
          className="h-1.5 w-full cursor-pointer accent-[var(--accent)]"
        />
      </div>
      <ul className="mt-5 flex flex-col gap-2.5">
        {CURVES.map((c) => {
          const ops = c.f(n);
          const w = Math.max(2, (Math.log10(ops + 1) / max) * 100);
          return (
            <li key={c.name} className="grid grid-cols-[76px_1fr_auto] items-center gap-3 text-[12.5px]">
              <span className="font-mono text-fg-muted">{c.name}</span>
              <span className="h-2.5 overflow-hidden rounded-full bg-hover">
                <span className={cn("block h-full rounded-full transition-[width] duration-500 ease-out", c.tone)} style={{ width: `${w}%` }} />
              </span>
              <span className="w-[92px] text-right tabular-nums text-fg">{fmtCount(ops)}</span>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 text-[11.5px] text-fg-subtle">Bars use a log scale so every curve stays visible. Read the numbers on the right for the real gap.</p>
    </VizFrame>
  );
}

/* ───────────────────────── Array in memory ───────────────────────── */

const BASE = 2000;

export function ArrayViz() {
  const [vals, setVals] = useState([12, 7, 31, 4, 19, 8]);
  const [sel, setSel] = useState(2);
  const [moves, setMoves] = useState<number | null>(null);
  const [shifting, setShifting] = useState(false);

  const insertFront = () => {
    if (shifting || vals.length >= 9) return;
    setShifting(true);
    setMoves(vals.length);
    setVals((v) => [Math.floor(Math.random() * 40) + 1, ...v]);
    window.setTimeout(() => setShifting(false), 600);
    setSel(0);
  };
  const reset = () => {
    setVals([12, 7, 31, 4, 19, 8]);
    setSel(2);
    setMoves(null);
  };

  return (
    <VizFrame
      title="Memory view"
      hint="Click a cell"
      foot={
        <>
          <span className="font-mono text-[12.5px] text-fg">
            address = {BASE} + {sel} × 4 = <b className="text-accent-fg">{BASE + sel * 4}</b>
          </span>
          <span className="ml-2">One sum, no searching. That is why reading by index is O(1).</span>
        </>
      }
    >
      <div className="thin-scroll -mx-1.5 overflow-x-auto px-1.5 py-1.5">
        <div className="flex w-max gap-1.5">
          {vals.map((v, i) => (
            <button
              key={`${i}-${v}-${vals.length}`}
              type="button"
              onClick={() => setSel(i)}
              aria-pressed={sel === i}
              className={cn(
                "group w-[58px] shrink-0 rounded-xl border bg-panel px-1 pb-2 pt-2.5 text-center transition-all",
                shifting && "animate-[shift_500ms_cubic-bezier(0.2,0.8,0.2,1)]",
                sel === i ? "border-accent shadow-[0_0_0_3px_color-mix(in_oklab,var(--accent)_18%,transparent)]" : "border-line hover:border-line-strong",
              )}
            >
              <span className="block text-[17px] font-semibold tabular-nums text-fg">{v}</span>
              <span className="mt-1 block font-mono text-[10.5px] text-fg-subtle">{BASE + i * 4}</span>
              <span className={cn("mt-1.5 block rounded-md py-0.5 font-mono text-[11px]", sel === i ? "bg-accent-soft text-accent-fg" : "bg-subtle text-fg-subtle")}>[{i}]</span>
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={insertFront} disabled={shifting || vals.length >= 9} className={ctl}>
          Insert at front
        </button>
        <button type="button" onClick={reset} className={ctl}>
          <Icon icon={RefreshIcon} size={14} /> Reset
        </button>
        {moves !== null && (
          <span className="animate-fade rounded-full bg-accent-soft px-3 py-1 text-[12.5px] font-medium text-accent-fg">
            {moves} items had to move
          </span>
        )}
      </div>
      <style>{`@keyframes shift{from{transform:translateX(-64px);opacity:.4}}`}</style>
    </VizFrame>
  );
}

/* ───────────────────────── Two pointers ───────────────────────── */

const TP = [1, 3, 4, 6, 9, 11];

type TPStep = { l: number; r: number; sum: number; verdict: "big" | "small" | "hit" };

function twoPointerSteps(target: number): TPStep[] {
  const out: TPStep[] = [];
  let l = 0;
  let r = TP.length - 1;
  while (l < r) {
    const sum = TP[l] + TP[r];
    const verdict = sum === target ? "hit" : sum > target ? "big" : "small";
    out.push({ l, r, sum, verdict });
    if (verdict === "hit") break;
    if (verdict === "big") r--;
    else l++;
  }
  return out;
}

export function TwoPointerViz() {
  const [target, setTarget] = useState(10);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(false);
  const steps = twoPointerSteps(target);
  const cur = steps[Math.min(step, steps.length - 1)];
  const last = step >= steps.length - 1;
  const found = last && cur?.verdict === "hit";

  useEffect(() => {
    if (!auto) return;
    if (last) {
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [auto, step, last]);

  const pick = (t: number) => {
    setTarget(t);
    setStep(0);
    setAuto(false);
  };

  const line = !cur
    ? ""
    : cur.verdict === "hit"
      ? `${TP[cur.l]} + ${TP[cur.r]} = ${cur.sum}. That's the target. Done in ${steps.length} step${steps.length > 1 ? "s" : ""}.`
      : cur.verdict === "big"
        ? `${TP[cur.l]} + ${TP[cur.r]} = ${cur.sum}, too big. ${TP[cur.r]} can't pair with anything larger than ${TP[cur.l]}, so drop it and move R left.`
        : `${TP[cur.l]} + ${TP[cur.r]} = ${cur.sum}, too small. ${TP[cur.l]} can't reach the target even with the biggest value, so drop it and move L right.`;
  const none = last && cur && cur.verdict !== "hit";

  return (
    <VizFrame
      title="Step through it"
      hint="Pick a target, then step"
      foot={
        <span aria-live="polite">
          {none ? <>No pair adds to {target}. The pointers met, so we know for sure, in {steps.length} steps. </> : line}
        </span>
      }
    >
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] font-medium text-fg-muted">Target</span>
        {[10, 15, 20, 7].map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => pick(t)}
            aria-pressed={target === t}
            className={cn(
              "h-7 min-w-9 rounded-lg border px-2 text-[12.5px] font-semibold tabular-nums transition-colors",
              target === t ? "border-accent bg-accent-soft text-accent-fg" : "border-line bg-panel text-fg-muted hover:border-line-strong",
            )}
          >
            {t}
          </button>
        ))}
      </div>

      <div className="thin-scroll overflow-x-auto pb-1">
        <div className="flex w-max gap-2">
          {TP.map((v, i) => {
            const dropped = cur && (i < cur.l || i > cur.r);
            const isL = cur?.l === i;
            const isR = cur?.r === i;
            return (
              <div key={i} className="flex w-[52px] flex-col items-center gap-1.5">
                <div
                  className={cn(
                    "grid h-[52px] w-full place-items-center rounded-xl border text-[16px] font-semibold tabular-nums transition-all duration-300",
                    dropped && "scale-95 border-dashed border-line bg-transparent text-fg-subtle/50",
                    !dropped && "border-line bg-panel text-fg",
                    (isL || isR) && !found && "border-accent bg-accent-soft text-accent-fg",
                    (isL || isR) && found && "border-success bg-success/10 text-success",
                  )}
                >
                  {v}
                </div>
                <span className={cn("h-5 font-mono text-[11px] font-bold", isL || isR ? "text-accent-fg" : "text-transparent")}>
                  {isL && isR ? "L=R" : isL ? "L ↑" : isR ? "R ↑" : "·"}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setAuto(false);
            setStep((s) => Math.min(s + 1, steps.length - 1));
          }}
          disabled={last}
          className={ctl}
        >
          Step
        </button>
        <button
          type="button"
          onClick={() => {
            if (last) setStep(0);
            setAuto((a) => !a);
          }}
          className={ctl}
        >
          <Icon icon={auto && !last ? PauseIcon : PlayIcon} size={14} /> {auto && !last ? "Pause" : last ? "Replay" : "Auto-play"}
        </button>
        <button
          type="button"
          onClick={() => {
            setStep(0);
            setAuto(false);
          }}
          className={ctl}
        >
          <Icon icon={RefreshIcon} size={14} /> Reset
        </button>
        <span className="ml-auto font-mono text-[12px] text-fg-subtle">
          step {Math.min(step + 1, steps.length)}/{steps.length}
        </span>
      </div>
    </VizFrame>
  );
}

/* ───────────────────────── Sliding window ───────────────────────── */

const SW = [2, 1, 5, 1, 3, 2, 4, 1];
const K = 3;

export function WindowViz() {
  const [start, setStart] = useState(0);
  const [auto, setAuto] = useState(false);
  const lastStart = SW.length - K;
  const sums = SW.map((_, i) => (i <= lastStart ? SW.slice(i, i + K).reduce((a, b) => a + b, 0) : 0));
  const best = Math.max(...sums.slice(0, start + 1));
  const bestAt = sums.indexOf(best);
  const done = start === lastStart;

  useEffect(() => {
    if (!auto || done) return;
    const t = window.setTimeout(() => setStart((s) => s + 1), 900);
    return () => clearTimeout(t);
  }, [auto, start, done]);

  return (
    <VizFrame
      title="Slide the window"
      hint={`Window size k = ${K}`}
      foot={
        start === 0 ? (
          <>First window: {SW.slice(0, K).join(" + ")} = <b className="text-fg">{sums[0]}</b>. Built once, the slow way.</>
        ) : (
          <span aria-live="polite">
            Add <b className="text-success">+{SW[start + K - 1]}</b>, drop <b className="text-danger">−{SW[start - 1]}</b> →{" "}
            <b className="text-fg">{sums[start]}</b>. Two operations, not {K}.{done && <> Best window sums to {best}.</>}
          </span>
        )
      }
    >
      <div className="relative">
        <div className="flex gap-2">
          {SW.map((v, i) => {
            const inWin = i >= start && i < start + K;
            return (
              <div
                key={i}
                className={cn(
                  "grid h-[52px] flex-1 place-items-center rounded-xl border text-[16px] font-semibold tabular-nums transition-colors duration-300",
                  inWin ? "border-accent bg-accent-soft text-accent-fg" : "border-line bg-panel text-fg-muted",
                )}
              >
                {v}
              </div>
            );
          })}
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-y-1 rounded-2xl border-2 border-accent transition-[left] duration-500 ease-out"
          style={{ left: `calc(${(start / SW.length) * 100}% - 3px)`, width: `calc(${(K / SW.length) * 100}% + 3px)` }}
        />
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:max-w-[320px]">
        <div className="rounded-xl border border-line bg-panel px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">Current sum</p>
          <p className="text-[20px] font-semibold tabular-nums text-fg">{sums[start]}</p>
        </div>
        <div className="rounded-xl border border-line bg-panel px-3 py-2">
          <p className="text-[11px] font-medium uppercase tracking-wide text-fg-subtle">Best so far</p>
          <p className="text-[20px] font-semibold tabular-nums text-fg">
            {best} <span className="text-[11px] font-normal text-fg-subtle">@ {bestAt}</span>
          </p>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => { setAuto(false); setStart((s) => Math.min(s + 1, lastStart)); }} disabled={done} className={ctl}>
          Slide
        </button>
        <button type="button" onClick={() => { if (done) setStart(0); setAuto((a) => !a); }} className={ctl}>
          <Icon icon={auto && !done ? PauseIcon : PlayIcon} size={14} /> {auto && !done ? "Pause" : done ? "Replay" : "Auto-play"}
        </button>
        <button type="button" onClick={() => { setStart(0); setAuto(false); }} className={ctl}>
          <Icon icon={RefreshIcon} size={14} /> Reset
        </button>
      </div>
    </VizFrame>
  );
}
