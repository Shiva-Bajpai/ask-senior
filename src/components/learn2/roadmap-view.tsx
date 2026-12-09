"use client";

import { ArrowRight01Icon, Brain02Icon, Calendar03Icon, CodeIcon, FlashIcon, FunctionIcon, GitBranchIcon, GridTableIcon, HashtagIcon, Layers01Icon, Tick02Icon, Timer01Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ALL_LESSONS } from "@/lib/learn/dsa";
import { CONCEPT_BY_ID } from "@/lib/learn2/graph";
import { STAGES, buildPlan, nextLesson, planSummary } from "@/lib/learn2/roadmap";
import { l2, useL2, type Minutes } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { SenLive } from "../sen-live";
import { Icon } from "../ui";
import { BrainGraph } from "./brain-graph";
import { Composer } from "./composer";
import { SenBubble, YouBubble } from "./thread";
import "./learn2.css";

const ORDER = ALL_LESSONS.map((l) => l.slug);

/** A proper padlock: the icon set's lock reads as a keyhole at small sizes. */
function Padlock({ size = 14, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <rect x="4.5" y="10.5" width="15" height="10" rx="2.5" />
      <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
      <circle cx="12" cy="15.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}

const STAGE_ICON: Record<string, IconSvgElement> = {
  complexity: FunctionIcon,
  arrays: GridTableIcon,
  hashing: HashtagIcon,
  linear: Layers01Icon,
  trees: GitBranchIcon,
  dp: Brain02Icon,
  "x-contest": FlashIcon,
  "x-mock": Timer01Icon,
};

const PACE_NAME: Record<number, string> = { 20: "Light", 40: "Steady", 60: "Focused", 90: "Intense" };
const PACES: Minutes[] = [20, 40, 60, 90];

type Say = { id: number; who: "you" | "sen"; text: string };

export function RoadmapView() {
  const state = useL2();
  const plan = useMemo(() => buildPlan(state), [state]);
  const horizon = state.profile?.horizon ?? 16;
  const minutes = state.profile?.minutes ?? 40;
  const [open, setOpen] = useState<string | null>(null);
  const [talk, setTalk] = useState<Say[]>([]);
  const [hoverStage, setHoverStage] = useState<string | null>(null);
  const first = nextLesson(state.done, state.mastery, ORDER);
  const activeId = open ?? hoverStage ?? plan.activeId;
  const activeStage = plan.stages.find((s) => s.id === activeId);

  const chat = useRef<HTMLDivElement>(null);
  const toEnd = useCallback(() => chat.current?.scrollTo({ top: chat.current.scrollHeight }), []);
  useEffect(() => {
    toEnd();
  }, [talk.length, toEnd]);

  const say = (who: Say["who"], text: string) => setTalk((t) => [...t.slice(-5), { id: Date.now() + t.length, who, text }]);

  // Sen re-plans from plain language. This is the shape a real model would return as a structured plan edit.
  const adjust = (text: string) => {
    const q = text.toLowerCase();
    say("you", text);
    const before = plan.totalDays;
    const stageHit = STAGES.find((s) => !s.optional && q.includes(s.title.toLowerCase().split(" ")[0]));
    if (/skip|already know|know/.test(q) && stageHit) {
      l2.setPlan({ skip: [...new Set([...state.plan.skip, stageHit.id])] }, `Skipped “${stageHit.title}” at your request.`);
      const after = buildPlan({ ...state, plan: { ...state.plan, skip: [...state.plan.skip, stageHit.id] } }).totalDays;
      return say("sen", `Done. I took “${stageHit.title}” out and saved you ${before - after} days. I'll still weave its key ideas into later practice so nothing goes stale.`);
    }
    if (/restore|bring back|undo/.test(q)) {
      l2.setPlan({ skip: [] }, "Restored every skipped stage.");
      return say("sen", "Everything's back in. I'd rather you skip with a check than skip blind, so I'll quiz you before moving on.");
    }
    if (/slow|less time|busy|exam/.test(q)) {
      const nm = (minutes === 90 ? 60 : minutes === 60 ? 40 : 20) as Minutes;
      l2.setMinutes(nm);
      return say("sen", `Understood. I've dropped you to ${nm} minutes a day. The plan stretches accordingly, and I'll shorten each session instead of cutting content.`);
    }
    if (/fast|faster|more time|speed|push/.test(q)) {
      const nm = (minutes === 20 ? 40 : minutes === 40 ? 60 : 90) as Minutes;
      l2.setMinutes(nm);
      return say("sen", `Let's go. ${nm} minutes a day now. Fair warning: I'll watch for burnout and ease off if your accuracy dips.`);
    }
    if (/contest|compet|codeforces/.test(q)) {
      l2.setPlan({ extra: [...new Set([...state.plan.extra, "x-contest"])] }, "Added Contest tactics.");
      return say("sen", "Added a Contest tactics stage at the end: reading problems fast, spotting the pattern, managing the clock.");
    }
    if (/mock|interview|placement/.test(q)) {
      l2.setPlan({ extra: [...new Set([...state.plan.extra, "x-mock"])], focus: "interviews" }, "Added timed mock rounds.");
      return say("sen", "Added timed mock rounds. I'll play the interviewer, then debrief you on communication as well as correctness.");
    }
    say("sen", "I can change pace (\"slow down\", \"push harder\"), skip a stage (\"skip arrays, I know it\"), or add contest tactics or mock interviews. Which one?");
  };

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-5 sm:px-6 lg:px-8 lg:py-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between sm:gap-8">
        <div className="flex min-w-0 flex-col gap-1.5">
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] sm:text-[34px]">
          {state.profile ? (
            <>
              <span className="text-accent-fg">{plan.totalDays} days</span> to ready, {state.profile.name}.
            </>
          ) : (
            "A roadmap that bends to you."
          )}
        </h1>
        <p className="max-w-[62ch] text-[15px] leading-relaxed text-fg-muted">
          {state.profile ? planSummary(plan, horizon) : "Tell Sen what you already know and it builds this around you. Until then, here's the default path."}{" "}
          {plan.savedDays > 0 && <span className="font-medium text-fg">Your existing knowledge saved {plan.savedDays} days.</span>}
        </p>
        </div>
        <Link href="/meet-sen" className="inline-flex h-10 w-fit shrink-0 items-center gap-2 rounded-xl pl-4 pr-3.5 text-[14px] font-semibold transition-[filter] btn-primary" aria-label="Build your roadmap again with Sen">
          Build again with <SenLive size={28} /> <Icon icon={ArrowRight01Icon} size={15} />
        </Link>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
        <ol className="relative flex min-w-0 flex-col gap-3">
          <span aria-hidden="true" className="absolute bottom-6 left-[19px] top-6 w-px bg-gradient-to-b from-success via-accent to-line-strong" />
          {plan.stages.map((s, i) => {
            const isOpen = open === s.id;
            const active = s.status === "active";
            const locked = !!s.opensWeek && s.opensWeek > 2 && s.status !== "done" && s.status !== "skipped" && !active;
            return (
              <li key={s.id} className="relative pl-12">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute left-0 top-4 grid size-10 place-items-center rounded-2xl border transition-colors",
                    s.status === "done"
                      ? "border-success/25 bg-[color-mix(in_oklab,var(--success)_12%,var(--panel))] text-success"
                      : active
                        ? "border-transparent bg-[var(--accent-solid,#0a72c4)] text-white shadow-[0_0_0_5px_color-mix(in_oklab,var(--accent)_20%,transparent)]"
                        : s.status === "skipped"
                          ? "border-line bg-panel text-fg-subtle/70"
                          : locked
                            ? "border-line bg-subtle text-fg-subtle/80"
                            : "border-line-strong bg-panel text-fg-muted",
                  )}
                >
                  {locked ? <Padlock size={16} /> : <Icon icon={STAGE_ICON[s.id] ?? CodeIcon} size={18} />}
                  {s.status === "done" && (
                    <span className="absolute -bottom-1 -right-1 grid size-4 place-items-center rounded-full bg-success text-white ring-2 ring-panel">
                      <Icon icon={Tick02Icon} size={10} strokeWidth={3.2} />
                    </span>
                  )}
                </span>
                {s.status === "skipped" && (
                  <button
                    type="button"
                    onClick={() => l2.setPlan({ skip: state.plan.skip.filter((x) => x !== s.id) }, `Brought back “${s.title}”.`)}
                    className="absolute right-4 top-4 z-[1] inline-flex h-8 items-center gap-1.5 rounded-full bg-accent-soft px-3 text-[12.5px] font-semibold text-accent-fg transition-colors hover:bg-accent hover:text-white"
                  >
                    Bring it back
                  </button>
                )}
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpen(isOpen ? null : s.id)}
                  onMouseEnter={() => setHoverStage(s.id)}
                  onMouseLeave={() => setHoverStage(null)}
                  className={cn(
                    "w-full rounded-2xl border p-4 text-left transition-all",
                    active ? "border-accent/50 bg-accent-soft/35 shadow-raised" : locked ? "border-line bg-subtle/40 hover:bg-subtle/70" : "border-line bg-panel hover:border-line-strong",
                    s.status === "skipped" && "pr-32 opacity-70",
                  )}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[12px] font-medium text-fg-subtle">
                        Stage {i + 1}{s.status === "done" ? " · Already known" : s.status === "skipped" ? " · Skipped" : s.days ? ` · Days ${s.startDay}–${s.endDay}` : ""}
                        {s.fastTrack && " · fast-track"}
                        {s.optional && " · added for your goal"}
                      </p>
                      <h3 className={cn("text-[16px] font-semibold tracking-[-0.02em]", locked ? "text-fg-muted" : "text-fg")}>{s.title}</h3>
                      <p className={cn("mt-0.5 text-[13.5px] leading-snug", locked ? "text-fg-subtle" : "text-fg-muted")}>{s.blurb}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1.5">
                      {active && <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11.5px] font-semibold text-accent-fg">You are here</span>}
                      {locked && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-subtle px-2.5 py-1 text-[11.5px] font-medium text-fg-subtle">
                          <Padlock size={12} /> Opens week {s.opensWeek}
                        </span>
                      )}
                    </div>
                  </div>
                  {isOpen && (
                    <div className="l2-rise mt-3 border-t border-line pt-3">
                      <p className="flex gap-2 text-[13.5px] leading-relaxed text-fg-muted">
                        <Icon icon={Calendar03Icon} size={15} className="mt-0.5 text-accent-fg" />
                        <span>
                          <b className="font-medium text-fg">Why here: </b>
                          {s.why}
                        </span>
                      </p>
                      {s.concepts.length > 0 && (
                        <ul className="mt-3 flex flex-wrap gap-1.5">
                          {s.concepts.map((c) => {
                            const m = Math.round((state.mastery[c] ?? 0) * 100);
                            return (
                              <li key={c} className="inline-flex items-center gap-1.5 rounded-full border border-line bg-subtle px-2.5 py-1 text-[12.5px] text-fg-muted">
                                <span className={cn("size-1.5 rounded-full", m >= 70 ? "bg-success" : m > 4 ? "bg-accent" : "bg-line-strong")} />
                                {CONCEPT_BY_ID[c]?.label}
                                {m > 4 && <span className="tabular-nums text-fg-subtle">{m}%</span>}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                      {locked && (
                        <p className="mt-3 flex items-center gap-2 text-[12.5px] text-fg-subtle">
                          <Padlock size={13} /> Locked until week {s.opensWeek}. You can read what&apos;s inside, but Sen won&apos;t start it early.
                        </p>
                      )}
                      {active && first && (
                        <Link
                          href={`/learn/session/${first}`}
                          onClick={(e) => e.stopPropagation()}
                          className="mt-3 inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold transition-[filter,transform] active:scale-[0.98] btn-primary"
                        >
                          Start this stage with Sen <Icon icon={ArrowRight01Icon} size={15} />
                        </Link>
                      )}
                    </div>
                  )}
                </button>
              </li>
            );
          })}
        </ol>

        <div className="flex min-w-0 flex-col gap-5 lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start">
          <section aria-label="Pace" className="shrink-0 rounded-3xl border border-line bg-panel p-4 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="text-[14px] font-semibold">Daily pace</h2>
                <p className="mt-0.5 text-[12.5px] text-fg-subtle">How long you can give it each day</p>
              </div>
              <p className="text-right">
                <span className="block text-[26px] font-semibold leading-none tracking-[-0.04em] tabular-nums text-fg">{minutes}</span>
                <span className="text-[11.5px] text-fg-subtle">min / day</span>
              </p>
            </div>
            <div className="relative mt-4 grid grid-cols-4 rounded-2xl bg-subtle p-1.5" role="radiogroup" aria-label="Minutes per day">
              {PACES.includes(minutes) && (
                <span
                  aria-hidden="true"
                  className="absolute bottom-1.5 left-1.5 top-1.5 rounded-xl bg-[var(--accent-solid,#0a72c4)] shadow-[0_6px_14px_-6px_var(--accent-solid,#0a72c4)] transition-transform duration-300 ease-[cubic-bezier(0.34,1.25,0.45,1)] motion-reduce:transition-none"
                  style={{ width: "calc((100% - 12px) / 4)", transform: `translateX(${PACES.indexOf(minutes) * 100}%)` }}
                />
              )}
              {PACES.map((m) => {
                const on = minutes === m;
                return (
                  <button
                    key={m}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={!state.profile}
                    onClick={() => l2.setMinutes(m)}
                    className={cn(
                      "relative z-[1] flex flex-col items-center gap-0.5 rounded-xl py-2.5 transition-colors duration-200 active:scale-[0.97] disabled:cursor-not-allowed",
                      on ? "text-white" : "text-fg-muted hover:text-fg disabled:opacity-50 disabled:hover:text-fg-muted",
                    )}
                  >
                    <span className="text-[16px] font-semibold leading-none tabular-nums">{m}</span>
                    <span className={cn("text-[10.5px] font-medium transition-colors", on ? "text-white" : "text-fg-subtle")}>{PACE_NAME[m]}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-3.5 flex items-center gap-2 rounded-xl bg-accent-soft/50 px-3 py-2.5 text-[13px] leading-snug text-fg-muted">
              <Icon icon={Calendar03Icon} size={15} className="shrink-0 text-accent-fg" />
              {state.profile ? (
                <span>
                  At {minutes} minutes a day you&apos;re ready in <b className="font-semibold text-fg">{plan.totalDays} days</b>.
                </span>
              ) : (
                <span>Meet Sen first, then your pace sets the dates.</span>
              )}
            </p>
          </section>

          <section aria-label="Where this goes on the map" className="shrink-0 rounded-3xl border border-line bg-panel p-4">
            <h2 className="px-1 text-[14px] font-semibold">{activeStage ? activeStage.title : "On your map"}</h2>
            <BrainGraph
              mastery={state.mastery}
              visible={activeStage && activeStage.concepts.length && open ? new Set([...activeStage.concepts, ...activeStage.concepts.flatMap((c) => CONCEPT_BY_ID[c]?.needs ?? [])]) : null}
              labels="lit"
              calmEdges
              initials={currentUser.initials}
              className="mt-1"
              zoomable
              controlsUp
            />
          </section>

          <section aria-label="Adjust with Sen" className="relative flex min-h-0 flex-col overflow-hidden rounded-3xl border border-line bg-panel p-4 sm:p-5">
            <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-[radial-gradient(closest-side,rgb(0_163_255/0.10),transparent)]" />
            <div className="relative flex shrink-0 items-center gap-3.5">
              <SenLive size={52} mood={talk.length ? "happy" : "wave"} />
              <div className="min-w-0">
                <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Change the plan with Sen</h2>
                <p className="text-[12.5px] leading-snug text-fg-subtle">Say it the way you would to a friend. Every date re-plans.</p>
              </div>
            </div>
            {talk.length > 0 && (
              <div ref={chat} className="thin-scroll relative -mx-1 mt-4 flex max-h-[260px] min-h-[96px] flex-col gap-3 overflow-y-auto overscroll-contain px-1" aria-live="polite">
                {talk.map((t) =>
                  t.who === "you" ? (
                    <YouBubble key={t.id}>{t.text}</YouBubble>
                  ) : (
                    <SenBubble key={t.id} text={t.text} steps={["Re-planning"]} delay={550} onTick={toEnd} />
                  ),
                )}
              </div>
            )}
            <div className="thin-scroll relative -mx-1 mt-4 flex shrink-0 gap-2 overflow-x-auto px-1 pb-1" role="group" aria-label="Quick changes">
              {[
                ["Slow down", "Slow down, I'm busy with exams"],
                ["Push harder", "Push me harder"],
                ["Skip arrays", "Skip arrays, I already know it"],
                ["Add contest tactics", "Add contest tactics"],
                ["Add mock interviews", "Add mock interviews"],
              ].map(([label, say]) => (
                <button key={label} type="button" onClick={() => adjust(say)} className="inline-flex h-8 shrink-0 items-center whitespace-nowrap rounded-full border border-line bg-panel px-3.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-accent/40 hover:bg-accent-soft/50 hover:text-fg active:scale-[0.97]">
                  {label}
                </button>
              ))}
            </div>
            <Composer className="relative mt-3 shrink-0" onSubmit={adjust} placeholder="e.g. “Skip arrays, I know it”" label="Tell Sen how to change your plan" />
          </section>
        </div>
      </div>
    </div>
  );
}
