"use client";

import { Cancel01Icon, Mic01Icon, MicOff01Icon, Refresh01Icon, SentIcon, Bookmark01Icon, Idea01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { grade, verdict, type RecallPrompt } from "@/lib/learn2/recall";
import { Icon } from "../ui";
import { SenOrb } from "./sen-orb";
import { useDictation } from "./use-dictation";
import "./learn2.css";

type Phase = "ask" | "result";

/**
 * Recall mode: everything else blurs away. Sen asks one question, you answer from memory (typed or spoken),
 * then Sen shows what you covered, what slipped, and the answer it would give.
 */
export function RecallOverlay({
  prompts,
  topic,
  onClose,
  onFinish,
  onSaveNote,
}: {
  prompts: RecallPrompt[];
  topic: string;
  onClose: () => void;
  /** Called once per answered question so the map can move. */
  onFinish: (r: { score: number; delta: number; title: string; answered: number }) => void;
  onSaveNote: (text: string) => void;
}) {
  const [i, setI] = useState(0);
  const [phase, setPhase] = useState<Phase>("ask");
  const [text, setText] = useState("");
  const [hintShown, setHintShown] = useState(false);
  const [saved, setSaved] = useState(false);
  const [scores, setScores] = useState<number[]>([]);
  const area = useRef<HTMLTextAreaElement>(null);
  const prompt = prompts[i % prompts.length];

  const voice = useDictation((chunk) => setText((t) => (t ? `${t} ${chunk}` : chunk)));

  useEffect(() => {
    area.current?.focus();
  }, [i, phase]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const result = useMemo(() => (phase === "result" ? grade(text, prompt.keys) : null), [phase, text, prompt]);
  const v = result ? verdict(result.score) : null;

  const submit = () => {
    if (text.trim().length < 3) return;
    voice.stop();
    const r = grade(text, prompt.keys);
    const vd = verdict(r.score);
    setScores((s) => [...s, r.score]);
    setPhase("result");
    onFinish({ score: r.score, delta: vd.delta, title: vd.title, answered: scores.length + 1 });
  };

  const again = () => {
    setI((n) => n + 1);
    setText("");
    setHintShown(false);
    setSaved(false);
    setPhase("ask");
  };

  const avg = scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 100) : 0;
  const pct = result ? Math.round(result.score * 100) : 0;
  const ring = 2 * Math.PI * 30;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label={`Recall: ${topic}`}>
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-black/[0.04] backdrop-blur-xl backdrop-saturate-100" />

      <div className="relative flex max-h-full w-full max-w-[680px] animate-pop flex-col">
        <div className="mb-4 flex items-center gap-3">
          <SenOrb size={34} state={phase === "result" && v && v.tone === "strong" ? "cheer" : "idle"} />
          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-accent-fg">Recall · {topic}</p>
            <p className="text-[12.5px] text-fg-subtle">
              Question {Math.min(scores.length + (phase === "ask" ? 1 : 0), 99)}
              {scores.length > 0 && ` · averaging ${avg}%`}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close recall" className="grid size-9 place-items-center rounded-xl border border-line bg-panel/80 text-fg-muted hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={17} />
          </button>
        </div>

        <div className="thin-scroll min-h-0 overflow-y-auto rounded-3xl border border-line bg-panel p-5 sm:p-7">
          <h2 className="text-[20px] font-semibold leading-snug tracking-[-0.02em] text-fg sm:text-[22px]">{prompt.q}</h2>
          {prompt.kind === "teach" && phase === "ask" && <p className="mt-2 text-[13px] text-fg-subtle">Speaking it out loud works even better than typing.</p>}

          {phase === "ask" ? (
            <div className="l2-rise mt-5">
              <div className={cn("l2-composer rounded-2xl border bg-panel", voice.listening && "!border-[#ef4444]/50 ring-4 ring-[#ef4444]/10")}>
                <div className="relative z-[1] rounded-[inherit] bg-panel p-3">
                  <textarea
                    ref={area}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) {
                        e.preventDefault();
                        submit();
                      }
                    }}
                    rows={5}
                    placeholder={voice.listening ? "Listening… just talk." : "Write it from memory. Rough is fine."}
                    aria-label="Your answer"
                    className="thin-scroll block max-h-[40dvh] min-h-[120px] w-full resize-none bg-transparent text-[15.5px] leading-[1.6] text-fg outline-none placeholder:text-fg-subtle"
                  />
                  {voice.interim && <p className="px-0.5 pb-1 text-[14px] italic text-fg-subtle">{voice.interim}</p>}
                  <div className="mt-1 flex items-center gap-2">
                    {voice.supported ? (
                      <button
                        type="button"
                        onClick={voice.toggle}
                        aria-pressed={voice.listening}
                        className={cn(
                          "inline-flex h-9 items-center gap-2 rounded-full border px-3.5 text-[13px] font-medium transition-colors",
                          voice.listening ? "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#dc2626]" : "border-line text-fg-muted hover:bg-hover hover:text-fg",
                        )}
                      >
                        {voice.listening ? (
                          <>
                            <span className="relative grid size-2.5 place-items-center">
                              <span className="absolute size-full animate-ping rounded-full bg-[#ef4444] opacity-60 motion-reduce:hidden" />
                              <span className="size-2 rounded-full bg-[#ef4444]" />
                            </span>
                            Stop
                          </>
                        ) : (
                          <>
                            <Icon icon={Mic01Icon} size={15} /> Speak it
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 text-[12px] text-fg-subtle">
                        <Icon icon={MicOff01Icon} size={14} /> Voice isn&apos;t supported in this browser
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={submit}
                      disabled={text.trim().length < 3}
                      className="ml-auto inline-flex h-9 items-center gap-2 rounded-full bg-fg px-4 text-[13.5px] font-semibold text-panel transition-[transform,opacity] hover:opacity-85 active:scale-[0.97] disabled:bg-hover disabled:text-fg-subtle disabled:hover:opacity-100"
                    >
                      Check my answer <Icon icon={SentIcon} size={15} />
                    </button>
                  </div>
                </div>
              </div>
              {voice.error && <p className="mt-2 text-[12.5px] text-fg-muted">{voice.error}</p>}

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {hintShown ? (
                  <p className="l2-rise flex items-start gap-2 rounded-xl bg-subtle px-3.5 py-2.5 text-[13.5px] leading-relaxed text-fg-muted">
                    <Icon icon={Idea01Icon} size={16} className="mt-0.5 shrink-0 text-accent" /> {prompt.hint}
                  </p>
                ) : (
                  <button type="button" onClick={() => setHintShown(true)} className="inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-fg-muted hover:bg-hover hover:text-fg">
                    <Icon icon={Idea01Icon} size={15} /> Nudge me
                  </button>
                )}
                <button type="button" onClick={again} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[13px] font-medium text-fg-subtle hover:bg-hover hover:text-fg">
                  Different question
                </button>
              </div>
            </div>
          ) : (
            result &&
            v && (
              <div className="l2-rise mt-5 flex flex-col gap-5">
                <div className="flex items-center gap-4">
                  <svg width="76" height="76" viewBox="0 0 76 76" className="shrink-0" role="img" aria-label={`${pct} percent`}>
                    <circle cx="38" cy="38" r="30" fill="none" stroke="var(--line)" strokeWidth="6" />
                    <circle
                      cx="38"
                      cy="38"
                      r="30"
                      fill="none"
                      stroke={v.tone === "strong" ? "var(--success)" : v.tone === "mid" ? "var(--accent)" : "#f59e0b"}
                      strokeWidth="6"
                      strokeLinecap="round"
                      strokeDasharray={`${ring * result.score} ${ring}`}
                      transform="rotate(-90 38 38)"
                      style={{ transition: "stroke-dasharray 800ms cubic-bezier(0.2,0.8,0.2,1)" }}
                    />
                    <text x="38" y="43" textAnchor="middle" fontSize="17" fontWeight="650" fill="var(--fg)">
                      {pct}%
                    </text>
                  </svg>
                  <div>
                    <p className="text-[17px] font-semibold tracking-[-0.01em] text-fg">{v.title}</p>
                    <p className="mt-0.5 text-[13.5px] text-fg-muted">
                      You hit {result.hit.length} of {prompt.keys.length} key ideas.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">You covered</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.hit.length ? (
                        result.hit.map((k) => (
                          <span key={k} className="inline-flex items-center gap-1 rounded-full bg-success/10 px-2.5 py-1 text-[12.5px] font-medium text-fg">
                            <Icon icon={Tick02Icon} size={12} strokeWidth={3} className="text-success" /> {k}
                          </span>
                        ))
                      ) : (
                        <span className="text-[13px] text-fg-subtle">Nothing yet.</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Worth another look</p>
                    <div className="flex flex-wrap gap-1.5">
                      {result.miss.length ? (
                        result.miss.map((k) => (
                          <span key={k} className="rounded-full border border-dashed border-line-strong px-2.5 py-1 text-[12.5px] font-medium text-fg-muted">
                            {k}
                          </span>
                        ))
                      ) : (
                        <span className="text-[13px] text-fg-subtle">None. Nicely done.</span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl bg-subtle p-4">
                  <p className="mb-1 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-accent-fg">What I&apos;d say</p>
                  <p className="text-[14.5px] leading-relaxed text-fg">{prompt.model}</p>
                </div>

                <p className="text-[12px] leading-relaxed text-fg-subtle">I check for the key ideas, not exact wording, so a different way of saying it still counts. It&apos;s a quick pulse, not a grade.</p>

                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={again} className="inline-flex h-10 items-center gap-2 rounded-full bg-fg px-5 text-[14px] font-semibold text-panel hover:opacity-85 active:scale-[0.97]">
                    <Icon icon={Refresh01Icon} size={16} /> Another one
                  </button>
                  <button
                    type="button"
                    disabled={saved}
                    onClick={() => {
                      onSaveNote(`${prompt.q.replace(/^Without scrolling up: /, "")} ${prompt.model}`);
                      setSaved(true);
                    }}
                    className="inline-flex h-10 items-center gap-2 rounded-full border border-line px-4 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg disabled:opacity-60"
                  >
                    <Icon icon={saved ? Tick02Icon : Bookmark01Icon} size={15} /> {saved ? "Saved to notes" : "Save to notes"}
                  </button>
                  <button type="button" onClick={onClose} className="ml-auto h-10 rounded-full px-4 text-[13.5px] font-medium text-fg-subtle hover:bg-hover hover:text-fg">
                    Back to the lesson
                  </button>
                </div>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
