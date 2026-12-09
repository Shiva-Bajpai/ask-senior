"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Clock01Icon, Mic01Icon, Tick02Icon, VolumeHighIcon, Idea01Icon, Target01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { fmt, type Config, type Question } from "@/lib/interview/data";
import { SenOrb } from "../learn2/sen-orb";
import { DevMark } from "./dev-mark";
import { Icon } from "../ui";
import { Toggle } from "../settings/controls";
import { SenTick } from "./sen-tick";

const STAGES = ["Reading the job description", "Picking the skills to judge", "Choosing your questions", "Setting the bar for your level"];

const KIND: Record<Question["kind"], string> = { concept: "Concept", design: "Problem solving", behavioral: "Behavioral" };

/** Sen reads the brief out loud, so the learner sees the thinking before the round starts. */
export function Prep({ cfg, questions, onBack, onNext }: { cfg: Config; questions: Question[]; onBack: () => void; onNext: () => void }) {
  const [step, setStep] = useState(0);
  const done = step >= STAGES.length;

  useEffect(() => {
    if (done) return;
    const t = setTimeout(() => setStep((s) => s + 1), 1150);
    return () => clearTimeout(t);
  }, [step, done]);

  const words = useMemo(() => cfg.jd.trim().split(/(\s+)/), [cfg.jd]);
  const skillWords = useMemo(() => {
    const out = new Set<string>();
    for (const s of cfg.skills) for (const w of s.toLowerCase().split(" ")) if (w.length > 3) out.add(w);
    ["react", "sql", "api", "javascript", "typescript", "postgresql", "redis", "rest", "algorithms", "structures", "operating", "systems", "communicate", "ownership", "scale"].forEach((w) => out.add(w));
    return out;
  }, [cfg.skills]);

  const log = useMemo(
    () => [
      cfg.jd ? `Read ${cfg.jd.trim().split(/\s+/).length} words from the job description.` : `No job description, so I will use what a ${cfg.role.toLowerCase()} is usually tested on.`,
      `Found ${cfg.skills.length} skills: ${cfg.skills.slice(0, 3).join(", ")}${cfg.skills.length > 3 ? "…" : ""}`,
      `Picked ${questions.length} questions, one per skill where I can.`,
      `The bar for ${cfg.level === "intern" ? "an intern" : cfg.level === "newgrad" ? "a new grad" : "1 to 3 years"} is ${cfg.level === "intern" ? 60 : cfg.level === "newgrad" ? 70 : 78} out of 100.`,
    ],
    [cfg, questions.length],
  );

  const per = questions.map((q) => (q.kind === "behavioral" ? 4 : 5));
  const sum = per.reduce((a, b) => a + b, 0);

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <button type="button" onClick={onBack} className="mb-5 inline-flex h-8 items-center gap-1.5 rounded-lg px-2 text-[13px] font-medium text-fg-muted hover:bg-hover hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Edit interview
      </button>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* Left: the JD with a scan and highlights */}
        <section className="iv-rise rounded-3xl border border-line bg-panel p-5 sm:p-6 lg:sticky lg:top-6">
          <div className="flex items-center gap-3">
            <SenOrb size={40} state={done ? "cheer" : "searching"} />
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">{done ? "Brief ready" : "Sen is reading"}</p>
              <h1 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">{cfg.role}{cfg.company ? ` at ${cfg.company}` : ""}</h1>
            </div>
          </div>

          <div className="relative mt-5 overflow-hidden rounded-2xl bg-subtle p-4">
            {!done && step < 2 && <span className="iv-scan" aria-hidden="true" />}
            <p className="relative text-[13.5px] leading-[1.75] text-fg-muted">
              {cfg.jd
                ? words.map((w, i) => {
                    const hit = step >= 1 && skillWords.has(w.toLowerCase().replace(/[^a-z.]/g, ""));
                    return hit ? (
                      <mark key={i} className="iv-mark rounded-sm bg-transparent text-fg" style={{ ["--d" as string]: `${(i % 9) * 120}ms` }}>
                        {w}
                      </mark>
                    ) : (
                      <span key={i}>{w}</span>
                    );
                  })
                : `No job description was added. Sen is using the usual skills for a ${cfg.role.toLowerCase()}.`}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-1.5" aria-label="Skills Sen will judge">
            {cfg.skills.map((s, i) => (
              <span key={s} className={cn("inline-flex h-8 items-center gap-1.5 rounded-lg bg-accent-soft px-2.5 text-[12.5px] font-medium text-accent-fg", step >= 1 ? "iv-pop" : "opacity-0")} style={{ ["--d" as string]: `${i * 110}ms` }}>
                <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> {s}
              </span>
            ))}
          </div>

          <div className="mt-6 rounded-2xl bg-subtle p-4">
            <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">How the round works</p>
            <ul className="mt-2.5 space-y-2 text-[13.5px] leading-snug text-fg-muted">
              <li>Sen asks one question at a time and listens.</li>
              <li>Most answers get one follow-up.</li>
              <li>A hint is there if you freeze, for a few points.</li>
              <li>You can end any time and still get a scorecard.</li>
            </ul>
          </div>
        </section>

        {/* Right: Sen's thinking, then the plan */}
        <section className="space-y-4">
          <div className="iv-rise rounded-3xl border border-line bg-panel p-5 sm:p-6" style={{ ["--i" as string]: 1 }}>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Sen&apos;s thinking</h2>
            <ol className="mt-4 space-y-3" aria-live="polite">
              {STAGES.map((s, i) => {
                const state = i < step ? "done" : i === step ? "active" : "wait";
                return (
                  <li key={s} className="flex items-start gap-3">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center">
                      {state === "done" ? (
                        <SenTick size={20} />
                      ) : (
                        <span className={cn("grid size-5 place-items-center rounded-[32%]", state === "active" ? "border-2 border-accent" : "border border-line")}>
                          {state === "active" && <span className="size-1.5 animate-ping rounded-full bg-accent motion-reduce:animate-none" />}
                        </span>
                      )}
                    </span>
                    <span className="min-w-0">
                      <span className={cn("block text-[14px]", state === "wait" ? "text-fg-subtle" : "font-medium text-fg")}>{s}</span>
                      {state === "done" && <span className="iv-line block text-[12.5px] leading-snug text-fg-muted">{log[i]}</span>}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>

          {done && (
            <div className="iv-rise rounded-3xl border border-line bg-panel p-5 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Your interview plan</h2>
                  <p className="mt-0.5 text-[12.5px] text-fg-subtle">{questions.length} questions, about {sum} minutes</p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-subtle px-2.5 py-1 text-[12px] font-medium text-fg-muted">
                  <Icon icon={Target01Icon} size={12} /> Bar {cfg.level === "intern" ? 60 : cfg.level === "newgrad" ? 70 : 78}
                </span>
              </div>

              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-subtle p-3">
                <DevMark size={44} />
                <p className="text-[13px] leading-snug text-fg-muted">
                  <span className="font-semibold text-fg">Dev</span> will interview you. <span className="font-semibold text-fg">Sen</span> stays on your side and takes the notes.
                </p>
              </div>

              {/* time split, one segment per question */}
              <div className="mt-4 flex h-2 gap-1" role="img" aria-label="Time split across questions">
                {per.map((m, i) => (
                  <span key={i} className="iv-grow rounded-full bg-accent" style={{ flex: m, ["--i" as string]: i, opacity: 0.35 + 0.65 * ((i + 1) / per.length) }} />
                ))}
              </div>

              <ol className="mt-4 space-y-2">
                {questions.map((q, i) => (
                  <li key={q.id} className="iv-rise flex items-center gap-3 rounded-xl bg-subtle px-3 py-2.5" style={{ ["--i" as string]: i + 1 }}>
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-panel text-[12px] font-semibold tabular-nums text-fg-muted">{i + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-fg">{q.skill}</span>
                      <span className="block text-[12px] text-fg-subtle">{KIND[q.kind]}</span>
                    </span>
                    <span className="text-[12px] tabular-nums text-fg-subtle">{per[i]} min</span>
                  </li>
                ))}
              </ol>

              <button type="button" onClick={onNext} className="btn-primary mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl px-5 text-[14.5px] font-semibold sm:w-auto">
                Go to the waiting room <Icon icon={ArrowRight01Icon} size={16} />
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

/** The waiting room: Sen joins, a quick checklist, then a 3-2-1. */
export function Lobby({ cfg, count, voice, setVoice, onJoin }: { cfg: Config; count: number; voice: boolean; setVoice: (v: boolean) => void; onJoin: () => void }) {
  const [here, setHere] = useState(false);
  const [n, setN] = useState<number | null>(null);
  const [checks, setChecks] = useState([true, false, false]);

  useEffect(() => {
    const t = setTimeout(() => setHere(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (n === null) return;
    if (n === 0) {
      onJoin();
      return;
    }
    const t = setTimeout(() => setN(n - 1), 1000);
    return () => clearTimeout(t);
  }, [n, onJoin]);

  const items = [
    { t: "A quiet spot", d: "Interviews feel real when you can focus." },
    { t: "Answer out loud if you can", d: "Mic input uses your browser's speech recognition. Typing always works." },
    { t: "Think out loud", d: "Sen cares about how you reason, not only the final answer." },
  ];
  const ready = checks.every(Boolean);

  return (
    <div className="mx-auto w-full max-w-[760px] px-4 py-6 sm:px-6 lg:py-10">
      <section className="iv-rise overflow-hidden rounded-3xl bg-panel p-6 text-center sm:p-10">
        <div className="iv-stage mx-auto size-[168px]" data-mode={here ? "speaking" : "thinking"}>
          <span className="iv-ring" /> <span className="iv-ring" /> <span className="iv-ring" />
          <span className="relative">{n !== null && n > 0 ? <span key={n} className="iv-count grid size-24 place-items-center text-[64px] font-semibold tabular-nums tracking-[-0.04em] text-accent-fg">{n}</span> : <SenOrb size={96} state={here ? "speaking" : "thinking"} />}</span>
        </div>

        <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.03em] text-fg sm:text-[28px]">{here ? "Sen is here" : "Sen is joining…"}</h1>
        <p className="mx-auto mt-1.5 max-w-[46ch] text-[14.5px] leading-relaxed text-fg-muted" aria-live="polite">
          {here ? `${count} questions for ${cfg.role.toLowerCase()}${cfg.company ? ` at ${cfg.company}` : ""}. Sen will introduce your interviewer, Dev. Tick each line when you are ready.` : "Getting the room ready."}
        </p>

        <ul className="mx-auto mt-6 max-w-[460px] space-y-2 text-left">
          {items.map((it, i) => (
            <li key={it.t}>
              <button
                type="button"
                role="checkbox"
                aria-checked={checks[i]}
                disabled={!here || n !== null}
                onClick={() => setChecks(checks.map((c, j) => (j === i ? !c : c)))}
                className="flex w-full items-start gap-3 rounded-xl bg-subtle px-3.5 py-3 text-left transition-colors hover:bg-hover disabled:opacity-60"
              >
                <span className={cn("mt-0.5 grid size-5 shrink-0 place-items-center rounded-md border", checks[i] ? "border-accent bg-accent text-on-accent" : "border-line-strong")}>{checks[i] && <Icon icon={Tick02Icon} size={12} strokeWidth={3} />}</span>
                <span>
                  <span className="block text-[14px] font-medium text-fg">{it.t}</span>
                  <span className="block text-[12.5px] leading-snug text-fg-muted">{it.d}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mx-auto mt-5 flex max-w-[460px] items-center justify-between gap-3 rounded-xl bg-subtle px-3.5 py-2.5 text-left">
          <span className="flex items-center gap-2.5 text-[13.5px] text-fg-muted">
            <Icon icon={VolumeHighIcon} size={16} /> Sen speaks out loud
          </span>
          <Toggle checked={voice} onChange={setVoice} label="Sen speaks out loud" />
        </div>

        <div className="mt-6 flex flex-col items-center gap-2">
          <button type="button" disabled={!here || !ready || n !== null} onClick={() => setN(3)} className="btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-7 text-[15px] font-semibold">
            <Icon icon={Mic01Icon} size={17} /> Start the interview
          </button>
          <span className="inline-flex items-center gap-1.5 text-[12.5px] text-fg-subtle tabular-nums">
            <Icon icon={Clock01Icon} size={13} /> {fmt(count * 270)} suggested · <Icon icon={Idea01Icon} size={13} /> hints cost a few points
          </span>
        </div>
      </section>
    </div>
  );
}
