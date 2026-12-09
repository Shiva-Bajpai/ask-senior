"use client";

import { ArrowRight01Icon, Cancel01Icon, CheckmarkBadge01Icon, Flag01Icon, Idea01Icon, Target02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { CONCEPTS, CONCEPT_BY_ID, LEVEL_LABEL, levelOf, litCount } from "@/lib/learn2/graph";
import { l2, mapProgress, shakyConcepts, strongConcepts, useL2 } from "@/lib/learn2/store";
import { EmptyState } from "../empty-art";
import { Icon } from "../ui";
import { useShell } from "../shell/shell-context";
import { BrainGraph, GraphLegend } from "./brain-graph";
import { ContinueLearning } from "./continue-learning";
import { SenOrb } from "./sen-orb";
import "./learn2.css";

export function MyBrain() {
  const state = useL2();
  const isNew = useIsNew();
  const { askSenior } = useShell();
  const [sel, setSel] = useState<string | null>(null);
  const c = sel ? CONCEPT_BY_ID[sel] : null;
  const m = c ? state.mastery[c.id] ?? 0 : 0;
  const strong = strongConcepts(state.mastery, 8);
  const shaky = shakyConcepts(state.mastery, 8);
  const empty = litCount(state.mastery) === 0;

  const lit = litCount(state.mastery);
  const solid = CONCEPTS.filter((x) => (state.mastery[x.id] ?? 0) >= 0.7).length;
  const mastered = mapProgress(state.mastery);
  const sessions = state.done.length;
  const sessionGoal = Math.max(5, Math.ceil((sessions + 1) / 5) * 5);
  const dark = CONCEPTS.length - lit;
  const stats: { label: string; value: string; unit?: string; note: string; icon: typeof Idea01Icon; bar: number; tone: "accent" | "success" }[] = [
    { label: "Concepts started", value: String(lit), unit: `/${CONCEPTS.length}`, note: dark > 0 ? `${dark} still to light up` : "Every concept lit", icon: Idea01Icon, bar: lit / CONCEPTS.length, tone: "accent" },
    { label: "Overall mastery", value: String(mastered), unit: "%", note: "Average across the whole map", icon: Target02Icon, bar: mastered / 100, tone: "accent" },
    { label: "Solid concepts", value: String(solid), unit: `/${CONCEPTS.length}`, note: "At 70% or more", icon: CheckmarkBadge01Icon, bar: solid / CONCEPTS.length, tone: "success" },
    { label: "Sessions done", value: String(sessions), unit: `/${sessionGoal}`, note: `${sessionGoal - sessions} to your next goal`, icon: Flag01Icon, bar: sessions / sessionGoal, tone: "accent" },
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] sm:text-[32px]">Everything you know, connected.</h1>
          <p className="mt-1.5 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted">You are at the centre. Each concept lights up as you learn it, and the lines show what leans on what.</p>
        </div>
        <div className="flex items-center gap-1">
          {!isNew && <button type="button" onClick={() => l2.fastForward()} className="h-8 rounded-lg px-3 text-[12.5px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
            Demo: fast-forward a month
          </button>}
          <button type="button" onClick={() => l2.reset()} className="h-8 rounded-lg px-3 text-[12.5px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
            Reset
          </button>
        </div>
      </header>

      <ContinueLearning />

      <dl className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-line bg-panel p-5">
            <dt className="flex items-center gap-2.5 text-[13px] font-medium text-fg-muted">
              <span className={cn("grid size-8 place-items-center rounded-xl", s.tone === "success" ? "bg-success/10 text-success" : "bg-accent-soft text-accent-fg")}>
                <Icon icon={s.icon} size={17} />
              </span>
              {s.label}
            </dt>
            <dd className="mt-4 text-[32px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-fg">
              {s.value}
              {s.unit && <span className="ml-0.5 text-[16px] font-medium tracking-normal text-fg-subtle">{s.unit}</span>}
            </dd>
            <dd className={cn("mt-4 h-1.5 overflow-hidden rounded-full", s.tone === "success" ? "bg-success/15" : "bg-accent/15")} aria-hidden="true">
              <div className={cn("h-full rounded-full transition-[width] duration-500", s.tone === "success" ? "bg-success" : "bg-accent")} style={{ width: `${Math.min(100, Math.max(s.bar > 0 ? 4 : 0, s.bar * 100))}%` }} />
            </dd>
            <dd className="mt-2.5 text-[12px] text-fg-subtle">{s.note}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section aria-label="Your knowledge map" className="relative min-w-0 self-start overflow-hidden rounded-3xl border border-line bg-panel p-4 sm:p-5">
          <div aria-hidden="true" className="l2-grid-bg pointer-events-none absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black_20%,transparent_75%)]" />
          <div className="relative flex items-center justify-between gap-3 px-1">
            <GraphLegend />
          </div>
          <BrainGraph mastery={state.mastery} selected={sel} onSelect={(id) => setSel((cur) => (cur === id ? null : id))} labels="all" calmEdges className="relative mt-2" zoomable controlsUp />
          {empty && (
            <p className="relative mt-1 text-center text-[13.5px] text-fg-muted">
              Nothing is lit yet. <Link href="/meet-sen" className="font-medium text-accent-fg hover:underline">Meet Sen</Link> or start a session, and this fills in.
            </p>
          )}
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <section aria-label="Concept detail" className="rounded-3xl border border-line bg-panel p-5">
            {c ? (
              <div className="l2-rise" key={c.id}>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className={cn("text-[12px] font-semibold", levelOf(m) === "strong" ? "text-success" : levelOf(m) === "unseen" ? "text-fg-subtle" : "text-accent-fg")}>{LEVEL_LABEL[levelOf(m)]}</p>
                    <h2 className="text-[19px] font-semibold tracking-[-0.025em]">{c.label}</h2>
                  </div>
                  <button type="button" onClick={() => setSel(null)} aria-label="Close detail" className="grid size-8 place-items-center rounded-lg text-fg-subtle hover:bg-hover hover:text-fg">
                    <Icon icon={Cancel01Icon} size={16} />
                  </button>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-hover">
                  <div className={cn("h-full rounded-full transition-[width] duration-500", levelOf(m) === "strong" ? "bg-gradient-to-r from-[#34d399] to-[#059669]" : "bg-accent")} style={{ width: `${Math.round(m * 100)}%` }} />
                </div>
                <p className="mt-1 text-right text-[12px] tabular-nums text-fg-subtle">{Math.round(m * 100)}%</p>
                <p className="mt-2 text-[14px] leading-relaxed text-fg-muted">{c.blurb}</p>
                {c.needs.length > 0 && (
                  <p className="mt-3 text-[13px] text-fg-muted">
                    <b className="font-medium text-fg">Builds on: </b>
                    {c.needs.map((n) => CONCEPT_BY_ID[n].label).join(", ")}
                  </p>
                )}
                <div className="mt-4 flex flex-col gap-2">
                  {c.lesson ? (
                    <Link href={`/learn/session/${c.lesson}`} className="btn-tactile inline-flex h-10 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold">
                      {m >= 0.05 ? "Review with Sen" : "Learn it with Sen"} <Icon icon={ArrowRight01Icon} size={15} />
                    </Link>
                  ) : (
                    <p className="rounded-xl bg-subtle px-3 py-2 text-[12.5px] text-fg-muted">This one opens as your college releases its module.</p>
                  )}
                  <button type="button" onClick={() => askSenior(`Explain ${c.label} to me and quiz me on it`)} className="btn-tactile-soft inline-flex h-10 items-center justify-center gap-2 rounded-xl text-[14px] font-semibold">
                    <SenOrb size={16} /> Ask Sen about it
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="flex items-center gap-2 text-[14px] font-semibold">
                  <SenOrb size={18} /> Sen&apos;s read on you
                </h2>
                <div className="mt-4 flex flex-col gap-4">
                  <div>
                    <p className="mb-2 text-[12px] font-medium text-fg-subtle">Strongest</p>
                    <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-28px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {strong.length ? strong.map((x) => <span key={x.id} className="shrink-0 rounded-full bg-success/12 px-2.5 py-1 text-[12.5px] font-medium text-success">{x.label}</span>) : <span className="text-[13px] text-fg-muted">{isNew ? "Complete your first lesson and Sen will start tracking this." : "Nothing solid yet, and that's fine."}</span>}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[12px] font-medium text-fg-subtle">Needs attention</p>
                    <div className="-mx-5 flex gap-1.5 overflow-x-auto px-5 pb-1 [mask-image:linear-gradient(to_right,transparent,black_20px,black_calc(100%-28px),transparent)] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                      {shaky.length ? shaky.map((x) => <span key={x.id} className="shrink-0 rounded-full bg-accent-soft px-2.5 py-1 text-[12.5px] font-medium text-accent-fg">{x.label}</span>) : <span className="text-[13px] text-fg-muted">{isNew ? "Nothing to review yet. Sen flags topics here once you have practised them." : "Nothing shaky right now."}</span>}
                    </div>
                  </div>
                  <p className="text-[12.5px] text-fg-subtle">Click any concept on the map for detail.</p>
                </div>
              </div>
            )}
          </section>

          <section aria-label="Timeline" className="rounded-3xl border border-line bg-panel p-5">
            <h2 className="text-[14px] font-semibold">What Sen has noticed</h2>
            {state.events.length ? (
              <ol className="mt-3 flex flex-col gap-3">
                {state.events.slice(0, 6).map((e) => (
                  <li key={e.id} className="flex gap-3 text-[13px] leading-snug">
                    <span aria-hidden="true" className={cn("mt-1.5 size-1.5 shrink-0 rounded-full", e.delta && e.delta < 0 ? "bg-danger" : "bg-accent")} />
                    <span className="text-fg-muted">{e.text}</span>
                  </li>
                ))}
              </ol>
            ) : (
              <EmptyState art="noticed" size={104} className="px-0 pb-2 pt-4" title="Nothing noticed yet" message={isNew ? "Finish a lesson and Sen writes down what clicked and what to revisit." : "Sen adds notes here as you learn."} />
            )}
          </section>

          {state.notes.length > 0 && (
            <section aria-label="Notes" className="rounded-3xl border border-line bg-panel p-5">
              <h2 className="text-[14px] font-semibold">Saved notes</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {state.notes.slice(0, 5).map((n) => (
                  <li key={n.id} className="group flex items-start gap-2 rounded-xl bg-subtle px-3 py-2 text-[12.5px] leading-snug text-fg-muted">
                    <span className="flex-1">{n.text}</span>
                    <button type="button" onClick={() => l2.removeNote(n.id)} aria-label="Delete note" className="text-fg-subtle opacity-0 transition-opacity hover:text-fg group-hover:opacity-100 focus-visible:opacity-100">
                      <Icon icon={Cancel01Icon} size={13} />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
