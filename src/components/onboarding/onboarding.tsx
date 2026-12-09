"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Book02Icon, CodeIcon, Medal01Icon, Tick02Icon, UniversityIcon, ViewIcon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Flame } from "@/components/flame";
import { StreamText } from "@/components/learn2/stream";
import { SenLive, type SenMood, type SenState } from "@/components/sen-live";
import { Icon, VerifiedBadge } from "@/components/ui";
import { BrainGraph } from "@/components/learn2/brain-graph";
import { cn } from "@/lib/cn";
import { ALL_LESSONS } from "@/lib/learn/dsa";
import { CONCEPTS, CONCEPT_BY_ID, litCount } from "@/lib/learn2/graph";
import { buildPlan, nextLesson } from "@/lib/learn2/roadmap";
import { l2, type Goal, type Minutes, type Profile, type Style } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { Dropdown } from "./dropdown";
import { LineFrame } from "./frame";
import Link from "next/link";
import { BRANCHES, GOALS, MAX_TOPICS, PACES, SAMPLE_EMAIL, STEPS as BASE_STEPS, TOPICS, YEARS, instituteFor } from "./data";

// The four questions of onboarding 3, plus Sen's map between topics and pace: tap what you already know.
const STEPS = [
  BASE_STEPS[0],
  BASE_STEPS[1],
  BASE_STEPS[2],
  { title: "What do you already know?", sub: "Tap what you've met. Tap again if you could teach it. Sen skips what you've got." },
  BASE_STEPS[3],
  { title: "How do you like to learn?", sub: "When something is new, how do you like it served? Pick as many as you like." },
] as const;

const STYLES: { id: Style; title: string; hint: string; icon: IconSvgElement }[] = [
  { id: "examples", title: "Examples first", hint: "Show it working, then explain", icon: CodeIcon },
  { id: "visual", title: "Visual & interactive", hint: "Let me move things around", icon: ViewIcon },
  { id: "theory", title: "Theory first", hint: "The idea first, then the code", icon: Book02Icon },
  { id: "challenge", title: "Challenge me", hint: "Throw a problem, I'll work it out", icon: Medal01Icon },
];

// Onboarding 3's look (line frame, blue panel, card), with Sen in the card: he asks, reacts to every answer, then sets your plan up.

type Answers = { branch: string; year: string; goal: string; topics: string[]; pace: string };

const tile = "group relative flex w-full rounded-lg border p-3.5 text-left transition-all focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15";
const tileState = (on: boolean) => (on ? "border-accent bg-accent-soft shadow-[0_0_0_1px_var(--accent)]" : "border-line bg-panel/60 hover:border-line-strong hover:bg-hover");

function Dot({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={cn("grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors", on ? "border-accent-fg bg-[var(--accent-solid,#0a72c4)] text-white" : "border-line-strong text-transparent")}>
      <Icon icon={Tick02Icon} size={11} strokeWidth={2.8} />
    </span>
  );
}

/** Where you are: six squares in a 3 by 2 grid that fill as you go. */
function Progress({ step, total }: { step: number; total: number }) {
  return (
    <div role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={Math.min(step + 1, total)} aria-valuetext={`Step ${Math.min(step + 1, total)} of ${total}`} aria-label="Onboarding progress" className="grid shrink-0 grid-cols-[repeat(3,10px)] gap-1">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} aria-hidden="true" className={cn("size-2.5 transition-colors duration-500", i < step ? "bg-success" : i === step ? "bg-accent" : "bg-line-strong")} />
      ))}
    </div>
  );
}

const GOAL_MAP: Record<string, Goal> = { placements: "placements", scratch: "curious", compete: "contests", "level-up": "projects" };
const MINUTES_MAP: Record<string, Minutes> = { light: 20, steady: 40, intense: 60 };
/** One of Sen's hands holding an edge: a soft rounded mitt that straddles it. No fingers, nothing creepy. */
function Hand() {
  return (
    <>
      <defs>
        <linearGradient id="sen-hand" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd9ec" />
          <stop offset="1" stopColor="#ffa8d2" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="24" height="14" rx="7" fill="url(#sen-hand)" stroke="rgb(255 255 255 / 0.5)" strokeWidth="1" />
      <ellipse cx="9" cy="5" rx="5" ry="1.8" fill="white" fillOpacity="0.55" />
    </>
  );
}

/** What Sen says on each step, and how he reacts to what you picked. */
function senLine(step: number, a: Answers, name: string, m: { lit: number; reaction: string | null; styles: Style[] }): { text: string; mood: SenMood } {
  if (step === 0) {
    if (a.branch && a.year) {
      const late = a.year === "4th" || a.year === "Graduated";
      return { mood: "happy", text: `${a.branch}, ${a.year}${a.year === "Graduated" ? "" : " year"}. ${late ? "Placement season is close, so we'll move with purpose." : a.year === "1st" ? "Plenty of runway. We'll build the foundations properly." : "A good time to start. There's room to do this well."}` };
    }
    return { mood: "wave", text: `Hi ${name}, I'm Sen. Tell me your branch and year and I'll work out where you should start.` };
  }
  if (step === 1) {
    const g = GOALS.find((x) => x.id === a.goal);
    const react: Record<string, string> = {
      placements: "Placements it is. I'll weight the plan towards what interviews actually ask.",
      scratch: "From scratch is a strong start. I'll go slowly where it matters and not skip ideas.",
      compete: "Contests. Then speed and pattern recognition come first, and I'll drill them.",
      "level-up": "Levelling up. I'll skip what you know and push where you're soft.",
    };
    return { mood: g ? "happy" : "focus", text: g ? react[g.id] : "What are you working toward? I'll shape the whole plan around it." };
  }
  if (step === 2) {
    if (a.topics.length === 0) return { mood: "focus", text: "Pick up to three. If you're unsure, start with data structures and algorithms, it's what everything else leans on." };
    const dsa = a.topics.some((t) => t.startsWith("Data structures"));
    return { mood: "happy", text: `${a.topics.length === MAX_TOPICS ? "Three is a focused set." : `${a.topics.length} picked.`} ${dsa ? "DSA is my strongest ground, so we'll start there." : "I'll fold these into your plan after the fundamentals."}` };
  }
  if (step === 3) {
    return { mood: m.lit ? "happy" : "focus", text: m.reaction ?? (m.lit ? `${m.lit} lit so far. Keep going, or press continue when that's you.` : "This is everything I can teach, with you in the middle. Tap what you already know, I'm watching the connections.") };
  }
  if (step === 5) {
    if (m.styles.length === 0) return { mood: "focus", text: "Last one. Pick whatever feels like you. I'll adapt as I see what actually works." };
    const first = STYLES.find((x) => x.id === m.styles[0])!;
    const react: Record<Style, string> = { examples: "Examples first, then. I'll show it working before I explain it.", visual: "Visual it is. You'll get things to move and poke at before any theory.", theory: "Theory first. I'll give you the idea cleanly, then the code.", challenge: "Challenge mode. I'll throw a problem and hold the hints back." };
    return { mood: "happy", text: `${react[first.id]}${m.styles.length > 1 ? ` And I'll mix in ${m.styles.length - 1 === 1 ? "your other pick" : "your other picks"}.` : ""}` };
  }
  const p = PACES.find((x) => x.id === a.pace);
  return { mood: "focus", text: p ? `${p.minutes} minutes a day is ${p.id === "light" ? "a habit you can actually keep. Small and steady beats a weekend marathon." : p.id === "steady" ? "the sweet spot for most students. Real progress every week." : "the fast track. I'll watch for burnout and ease off if your accuracy dips."}` : "How much time can you give on a normal day?" };
}

const SETUP = ["Reading your answers and your map", "Finding the gaps that matter", "Ordering topics by what depends on what", "Fitting it into your daily time", "Writing your first session"];

export function Onboarding() {
  const router = useRouter();
  const email = useSearchParams().get("email") ?? SAMPLE_EMAIL;
  const inst = instituteFor(email);
  const name = currentUser.name.split(" ")[0];

  const [step, setStep] = useState(0);
  const [done, setDone] = useState(0); // setup lines Sen has finished
  const [a, setAnswers] = useState<Answers>({ branch: "", year: "", goal: "", topics: [], pace: "steady" });
  const [known, setKnown] = useState<Record<string, number>>({});
  const [reaction, setReaction] = useState<string | null>(null);
  const [tapped, setTapped] = useState<string | null>(null);
  const [tapCount, setTapCount] = useState(0);
  const [pathLen, setPathLen] = useState(0);
  const [styles, setStyles] = useState<Style[]>([]);
  // Every answer makes Sen think for a moment before he says what he makes of it.
  const [thinking, setThinking] = useState(false);
  const thinkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const setA = (next: Answers) => {
    setAnswers(next);
    setThinking(true);
    if (thinkTimer.current) clearTimeout(thinkTimer.current);
    thinkTimer.current = setTimeout(() => setThinking(false), 850);
  };
  useEffect(() => () => void (thinkTimer.current && clearTimeout(thinkTimer.current)), []);

  const lit = litCount(known);
  const strong = Object.values(known).filter((v) => v >= 0.7).length;

  const total = STEPS.length;
  const setup = step === total;
  const last = step === total - 1;
  const ready = [!!a.branch && !!a.year, !!a.goal, a.topics.length > 0, true, !!a.pace, styles.length > 0][step] ?? false;
  const meta = STEPS[Math.min(step, total - 1)];
  const line = useMemo(() => senLine(Math.min(step, total - 1), a, name, { lit, reaction, styles }), [step, a, name, total, lit, reaction, styles]);

  const profile: Profile = useMemo(() => ({ name, goal: GOAL_MAP[a.goal] ?? "placements", minutes: MINUTES_MAP[a.pace] ?? 40, horizon: 16, styles }), [name, a.goal, a.pace, styles]);
  const plan = useMemo(() => buildPlan({ mastery: known, plan: { skip: [], extra: [] }, profile }), [known, profile]);
  const path = useMemo(() => plan.stages.filter((x) => x.status !== "done" && x.status !== "skipped").flatMap((x) => x.concepts), [plan]);
  const finished = setup && done >= SETUP.length && pathLen >= path.length;
  const firstLesson = nextLesson([], known, ALL_LESSONS.map((l) => l.slug)) ?? ALL_LESSONS[0].slug;
  const senState: SenState = setup ? (finished ? "celebrating" : "working") : thinking ? "thinking" : "idle";

  // Tapping a topic cycles its comfort level, and Sen reacts like someone watching.
  const tapConcept = (id: string) => {
    setTapped(id);
    setTapCount((n) => n + 1);
    setThinking(true);
    if (thinkTimer.current) clearTimeout(thinkTimer.current);
    thinkTimer.current = setTimeout(() => setThinking(false), 700);
    const cur = known[id] ?? 0;
    const nxt = cur === 0 ? 0.4 : cur < 0.7 ? 0.88 : 0;
    const c = CONCEPT_BY_ID[id];
    setKnown((k) => {
      const copy = { ...k };
      if (nxt === 0) delete copy[id];
      else copy[id] = nxt;
      return copy;
    });
    const gap = c.needs.find((pq) => !(known[pq] > 0) && pq !== id);
    setReaction(nxt === 0 ? `Cleared ${c.label}.` : nxt >= 0.7 ? (gap ? `${c.label} solid, but ${CONCEPT_BY_ID[gap].label} isn't lit. No stress, I'll check it lightly first.` : `${c.label}: solid. I'll skip the basics there.`) : `${c.label}: familiar, not automatic. I'll open with a quick refresher.`);
  };

  function save() {
    try {
      localStorage.setItem("as-onboarding", JSON.stringify(a));
    } catch {}
    // Sen's own profile, so the roadmap and sessions start personalised.
    l2.onboard(profile, known);
  }

  function next() {
    if (!ready) return;
    if (!last) return setStep((s) => s + 1);
    save();
    setStep(total);
  }

  // Sen "sets things up": the checklist ticks and your roadmap draws itself across the map.
  useEffect(() => {
    if (!setup) return;
    const a1 = setInterval(() => setDone((d) => Math.min(d + 1, SETUP.length)), 800);
    const a2 = setInterval(() => setPathLen((n) => Math.min(n + 1, path.length)), 230);
    return () => (clearInterval(a1), clearInterval(a2));
  }, [setup, path.length]);

  return (
    <div className="mt-32 flex w-full flex-col items-center sm:mt-28">
    <LineFrame className={cn("transition-[max-width] duration-500", step === 3 || setup ? "max-w-[720px]" : "max-w-[560px]")}>
      <div className="relative rounded-2xl p-3 shadow-[0_44px_90px_-34px_rgb(10_90_200/0.6)] sm:p-[50px]">
        {/* layer 2: bluish gradient panel */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f172a_0%,#123a6b_58%,#0a7bd1_130%)] ring-1 ring-inset ring-white/15">
          <div className="absolute inset-0 opacity-70" style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / 0.22) 1px, transparent 1.3px)", backgroundSize: "20px 20px" }} />
          <svg viewBox="0 0 520 520" className="absolute -right-44 -top-44 size-[520px] opacity-[0.16]">
            {[70, 120, 170, 220, 270].map((r) => (
              <circle key={r} cx="260" cy="260" r={r} fill="none" stroke="white" strokeWidth="1" />
            ))}
          </svg>
          <svg viewBox="0 0 520 520" className="absolute -bottom-44 -left-44 size-[520px] opacity-[0.12]">
            {[70, 120, 170, 220, 270].map((r) => (
              <circle key={r} cx="260" cy="260" r={r} fill="none" stroke="white" strokeWidth="1" />
            ))}
          </svg>
          <div className="absolute inset-x-0 top-0 h-32 bg-[radial-gradient(ellipse_60%_100%_at_50%_0%,rgb(255_255_255/0.14),transparent)]" />
        </div>

        {/* Sen is behind the blue panel: only the top half of him shows, and two hands hold its top edge. He thinks out loud above. */}
        <div className="pointer-events-none absolute bottom-full left-4 right-4 flex items-end gap-6 sm:left-6 sm:right-6 sm:gap-10">
          <div className="relative -mb-[22px] shrink-0">
            <div key={step} className="l2-rise relative z-0">
              <div className="animate-sen-peek motion-reduce:animate-none">
                <SenLive size={78} mood={line.mood} state={senState} />
              </div>
            </div>
            {/* hands gripping the edge: palm on top, fingers curled over the front of the panel */}
            <svg aria-hidden viewBox="0 0 26 16" className="absolute left-[-3px] top-[49px] z-[3] h-[16px] w-[26px] -rotate-[8deg] overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)]">
              <Hand />
            </svg>
            <svg aria-hidden viewBox="0 0 26 16" className="absolute left-[55px] top-[49px] z-[3] h-[16px] w-[26px] rotate-[8deg] overflow-visible drop-shadow-[0_2px_2px_rgb(0_0_0/0.35)]">
              <Hand />
            </svg>
          </div>
          <div className="relative z-[4] mb-9 min-w-0 flex-1 sm:mb-14">
            {/* a trail of thought-bubbles, bubble to Sen */}
            <span aria-hidden style={{ animationDelay: "0.5s" }} className="l2-thought-dot absolute -bottom-3.5 left-1 size-2.5 rounded-full" />
            <span aria-hidden style={{ animationDelay: "0.25s" }} className="l2-thought-dot absolute -bottom-6 -left-3 size-2 rounded-full" />
            <span aria-hidden style={{ animationDelay: "0s" }} className="l2-thought-dot absolute -bottom-8 -left-8 size-1.5 rounded-full" />
            <div className="relative rounded-[22px] rounded-bl-md border border-line bg-panel px-4 py-2.5 shadow-raised">
              <p className="mb-0.5 flex items-center gap-1.5 text-[11.5px] font-semibold text-fg-subtle">
                {thinking && !setup ? (
                  <>
                    Sen is thinking
                    <span className="l2-dots" aria-hidden>
                      <i />
                      <i />
                      <i />
                    </span>
                  </>
                ) : (
                  <>
                    Sen <span className="font-normal">· your AI Senior</span>
                  </>
                )}
              </p>
              <p aria-live="polite" className="min-h-[38px] text-[13.5px] leading-snug text-fg">
                <StreamText key={`${step}-${line.text}-${finished}`} text={setup ? (finished ? `Done. Here's your roadmap, ${name}. It keeps adjusting as I see how you learn.` : "Give me a moment while I build your roadmap.") : line.text} speed={14} />
              </p>
            </div>
          </div>
        </div>


        {/* layer 3: the card */}
        <section aria-labelledby="onb-title" className="relative z-[2] w-full rounded-lg bg-elevated shadow-[0_0_0_1px_var(--line),0_24px_48px_-16px_rgb(0_0_0/0.5)] dark:shadow-[0_0_0_1px_var(--line-strong),0_24px_48px_-16px_rgb(0_0_0/0.7)]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent opacity-70" />

          <div className="flex items-center gap-3 px-7 pt-6">
            <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-md bg-accent-soft text-[12px] font-semibold tracking-wide text-accent-fg ring-1 ring-accent/20">
              <Icon icon={UniversityIcon} size={19} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="truncate text-[13.5px] font-semibold tracking-[-0.01em]">{inst.name}</span>
                <VerifiedBadge size={14} label="Verified through your institute email" />
              </div>
              <div className="truncate text-[12px] text-fg-muted">{email}</div>
            </div>
            <Progress step={step} total={total} />
          </div>
          <div aria-hidden="true" className="mx-7 mt-5 h-px bg-line" />

          <div className="px-7 pb-7 pt-3">
            {!setup ? (
              <>
                <div key={step} className="mt-5 animate-[pop_360ms_cubic-bezier(0.2,0.8,0.2,1)_backwards] motion-reduce:animate-none">
                  <div className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-accent-fg">
                    Step {step + 1} of {total}
                  </div>
                  <h1 id="onb-title" className="mt-2 text-[26px] font-semibold leading-[1.1] tracking-[-0.04em]">
                    {meta.title}
                  </h1>
                  <p className="mt-1.5 text-[14px] leading-relaxed text-fg-muted">{meta.sub}</p>

                  <div className="mt-6">
                    {step === 0 && (
                      <div className="space-y-4">
                        <Dropdown label="Branch" placeholder="Select your branch" options={BRANCHES} value={a.branch} onChange={(branch) => setA({ ...a, branch })} />
                        <Dropdown label="Year of study" placeholder="Select your year" options={YEARS} value={a.year} onChange={(year) => setA({ ...a, year })} />
                      </div>
                    )}

                    {step === 1 && (
                      <div role="radiogroup" aria-label="Your goal" className="grid grid-cols-2 gap-2">
                        {GOALS.map((g) => {
                          const on = a.goal === g.id;
                          return (
                            <button key={g.id} type="button" role="radio" aria-checked={on} onClick={() => setA({ ...a, goal: g.id })} className={cn(tile, "flex-col gap-2.5", tileState(on))}>
                              <span className="flex w-full items-center justify-between">
                                <span className={cn("grid size-9 place-items-center rounded-md transition-colors", on ? "bg-[var(--accent-solid,#0a72c4)] text-white" : "bg-subtle text-fg-muted group-hover:text-fg")}>
                                  <Icon icon={g.icon} size={18} />
                                </span>
                                <Dot on={on} />
                              </span>
                              <span>
                                <span className="block text-[13.5px] font-semibold leading-tight">{g.title}</span>
                                <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">{g.hint}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {step === 3 && (
                      <div className="-mx-2 sm:-mx-3">
                        <div className="mb-1 flex items-center justify-between gap-4 px-2">
                          <p className="flex items-center gap-1.5 text-[12.5px] text-fg-subtle">
                            {lit === 0 && (
                              <span className="relative flex size-2 shrink-0">
                                <span className="absolute inline-flex size-full animate-ping rounded-full bg-[#34d399] opacity-70 motion-reduce:hidden" />
                                <span className="relative inline-flex size-2 rounded-full bg-[#34d399]" />
                              </span>
                            )}
                            {lit === 0 ? "Tap any topic you've already met" : "Tap a lit one again if you could teach it"}
                          </p>
                          <div className="w-[120px] shrink-0" aria-live="polite">
                            <p className="flex items-baseline justify-between text-[12px] text-fg-subtle">
                              <span>
                                <b className="text-[14px] font-semibold tabular-nums text-fg">{lit}</b> of {CONCEPTS.length}
                              </span>
                              {strong > 0 && <span className="font-medium text-success">{strong} solid</span>}
                            </p>
                            <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-hover" role="img" aria-label={`${lit} of ${CONCEPTS.length} topics lit`}>
                              <span className="h-full bg-gradient-to-r from-[#34d399] to-[#059669] transition-[width] duration-500" style={{ width: `${(strong / CONCEPTS.length) * 100}%` }} />
                              <span className="h-full bg-accent transition-[width] duration-500" style={{ width: `${((lit - strong) / CONCEPTS.length) * 100}%` }} />
                            </div>
                          </div>
                        </div>
                        <BrainGraph mastery={known} onSelect={tapConcept} labels="all" scale={1.25} active={tapped} pulseKey={tapCount} calmEdges title="Your knowledge map. Tap a concept to mark how well you know it." className="mx-auto w-full" zoomable controls={false} />
                      </div>
                    )}

                    {step === 2 && <Dropdown multi label="Topics" placeholder="Select up to three" options={TOPICS} values={a.topics} max={MAX_TOPICS} onChange={(topics) => setA({ ...a, topics })} />}

                    {step === 5 && (
                      <div className="grid grid-cols-2 gap-2" role="group" aria-label="How you like to learn">
                        {STYLES.map((st) => {
                          const on = styles.includes(st.id);
                          return (
                            <button
                              key={st.id}
                              type="button"
                              aria-pressed={on}
                              onClick={() => {
                                setStyles((cur) => (on ? cur.filter((x) => x !== st.id) : [...cur, st.id]));
                                setThinking(true);
                                if (thinkTimer.current) clearTimeout(thinkTimer.current);
                                thinkTimer.current = setTimeout(() => setThinking(false), 800);
                              }}
                              className={cn(tile, "flex-col gap-2.5", tileState(on))}
                            >
                              <span className="flex w-full items-center justify-between">
                                <span className={cn("grid size-9 place-items-center rounded-md transition-colors", on ? "bg-[var(--accent-solid,#0a72c4)] text-white" : "bg-subtle text-fg-muted group-hover:text-fg")}>
                                  <Icon icon={st.icon} size={18} />
                                </span>
                                <Dot on={on} />
                              </span>
                              <span>
                                <span className="block text-[13.5px] font-semibold leading-tight">{st.title}</span>
                                <span className="mt-0.5 block text-[12px] leading-snug text-fg-muted">{st.hint}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {step === 4 && (
                      <div>
                        <div role="radiogroup" aria-label="Daily pace" className="grid grid-cols-3 gap-2">
                          {PACES.map((p) => {
                            const on = a.pace === p.id;
                            return (
                              <button key={p.id} type="button" role="radio" aria-checked={on} onClick={() => setA({ ...a, pace: p.id })} className={cn(tile, "flex-col gap-0.5 px-3 py-3.5", tileState(on))}>
                                <span className="text-[12px] font-medium text-fg-muted">{p.title}</span>
                                <span className="mt-0.5 flex items-baseline gap-1">
                                  <span className="text-[26px] font-semibold leading-none tracking-[-0.04em] tabular-nums">{p.minutes}</span>
                                  <span className="text-[12px] text-fg-muted">min</span>
                                </span>
                                <span className="mt-1 text-[11.5px] leading-snug text-fg-subtle">{p.hint}</span>
                              </button>
                            );
                          })}
                        </div>
                        <p className="mt-3 flex items-center gap-1.5 text-[12.5px] text-fg-muted">
                          <Flame size={14} />
                          Hit your target each day to build a streak.
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-2.5">
                  {step > 0 && (
                    <button type="button" onClick={() => setStep((s) => s - 1)} aria-label="Back" className="inline-flex h-12 items-center justify-center rounded-md border border-line px-4 text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                      <Icon icon={ArrowLeft01Icon} size={16} />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={next}
                    disabled={!ready}
                    className={cn(
                      "group inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md text-[15px] font-semibold transition-all active:scale-[0.99]",
                      ready ? " btn-primary" : "cursor-not-allowed bg-active text-fg-subtle",
                    )}
                  >
                    {last ? "Build my roadmap" : step === 3 ? (lit ? "That's me" : "Start fresh") : "Continue"}
                    <Icon icon={ArrowRight01Icon} size={17} className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </>
            ) : (
              <div className="animate-[pop_360ms_cubic-bezier(0.2,0.8,0.2,1)_backwards] motion-reduce:animate-none">
                <h1 id="onb-title" className="mt-5 text-[26px] font-semibold leading-[1.1] tracking-[-0.04em]">
                  {finished ? "Your roadmap is ready" : "Building your roadmap"}
                </h1>

                {!finished ? (
                  <>
                    <div className="-mx-3 mt-2">
                      <BrainGraph mastery={known} path={path.slice(0, pathLen)} labels="lit" calmEdges title="Your roadmap drawn across your map" className="mx-auto w-full max-w-[520px]" />
                    </div>
                    <ul className="mt-3 flex flex-col gap-2.5" aria-live="polite">
                      {SETUP.map((t, i) => {
                        const st = i < done ? "done" : i === done ? "active" : "wait";
                        return (
                          <li key={t} className={cn("flex items-center gap-3 text-[14px] transition-colors", st === "wait" ? "text-fg-subtle" : "text-fg")}>
                            <span className={cn("grid size-5 shrink-0 place-items-center rounded-full transition-colors", st === "done" ? "bg-gradient-to-br from-[#34d399] to-[#059669] text-white" : "border border-line-strong")}>
                              {st === "done" ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : st === "active" ? <span className="size-1.5 animate-pulse rounded-full bg-accent" /> : null}
                            </span>
                            <span className={st === "active" ? "sen-shimmer font-medium" : undefined}>{t}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                ) : (
                  <div className="l2-rise">
                    <p className="mt-2 text-[14.5px] text-fg-muted">
                      <b className="font-semibold text-accent-fg">{plan.totalDays} study days</b>, ready by week {plan.readyWeek}.{plan.savedDays > 0 ? ` What you already know saved ${plan.savedDays} days.` : ""}
                    </p>
                    <div className="mt-4 flex h-2.5 gap-1" role="img" aria-label="How your days are spread across the roadmap">
                      {plan.stages
                        .filter((x) => x.status !== "skipped")
                        .map((x, i) => (
                          <span key={x.id} title={`${x.title} · ${x.status === "done" ? "known" : `${x.days} days`}`} style={{ flexGrow: Math.max(x.days, 1), flexBasis: 0 }} className={cn("rounded-full", x.status === "done" ? "bg-gradient-to-r from-[#34d399] to-[#059669]" : i % 2 ? "bg-accent" : "bg-[var(--accent-solid,#0a72c4)]")} />
                        ))}
                    </div>
                    <ol className="mt-4 grid gap-2 sm:grid-cols-2">
                      {plan.stages
                        .filter((x) => x.status !== "skipped")
                        .map((x, i) => (
                          <li key={x.id} className="flex items-center gap-3 rounded-lg border border-line px-3 py-2">
                            <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11.5px] font-semibold tabular-nums", x.status === "done" ? "bg-gradient-to-br from-[#34d399] to-[#059669] text-white" : "bg-subtle text-fg-muted")}>
                              {x.status === "done" ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : i + 1}
                            </span>
                            <span className={cn("min-w-0 flex-1 truncate text-[13px] font-medium", x.status === "done" ? "text-fg-subtle" : "text-fg")}>{x.title}</span>
                            <span className="shrink-0 text-[12px] tabular-nums text-fg-subtle">{x.status === "done" ? "known" : `${x.days}d`}</span>
                          </li>
                        ))}
                    </ol>
                    <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row">
                      <Link href="/home" className="inline-flex h-12 items-center justify-center rounded-md border border-line px-5 text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                        Go to home
                      </Link>
                      <button type="button" onClick={() => router.push(`/learn/session/${firstLesson}`)} className="group inline-flex h-12 flex-1 items-center justify-center gap-2 rounded-md text-[15px] font-semibold transition-all active:scale-[0.99] btn-primary">
                        Start my first session <Icon icon={ArrowRight01Icon} size={17} className="transition-transform group-hover:translate-x-0.5" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </LineFrame>
    </div>
  );
}
