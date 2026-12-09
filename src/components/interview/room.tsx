"use client";

import { Clock01Icon, Idea01Icon, Logout01Icon, Mic01Icon, MicOff01Icon } from "@hugeicons/core-free-icons";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { useUser } from "@/lib/use-user";
import { INTERVIEWER, fmt, scoreAnswer, type Answer, type Config, type Graded, type Question } from "@/lib/interview/data";
import { SenOrb } from "../learn2/sen-orb";
import { useDictation } from "../learn2/use-dictation";
import { Icon } from "../ui";
import { DEV_COLOR, DevMark } from "./dev-mark";

type Who = "sen" | "dev";
type Line = { who: Who; text: string };

/* ---------------- the two voices (Cartesia through our server) ---------------- */

const voiceCache = new Map<string, Promise<Blob | null>>();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Sen and Dev each have their own voice. A failed line is retried, never replaced by the browser's robotic voice. */
function loadVoice(who: Who, text: string, whisper = false) {
  const key = `${who}${whisper ? "~" : ":"}${text}`;
  let p = voiceCache.get(key);
  if (!p) {
    p = (async () => {
      for (let i = 0; i < 3; i++) {
        try {
          const r = await fetch("/api/interview/voice", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text, who, whisper }) });
          if (r.ok) return await r.blob();
        } catch {}
        await sleep(600 * (i + 1));
      }
      voiceCache.delete(key);
      return null;
    })();
    voiceCache.set(key, p);
  }
  return p;
}

/** One line, said out loud. The subtitle fills in word by word, in step with the audio. */
function Say({ line, voice, captions, onDone }: { line: Line; voice: boolean; captions: boolean; onDone: () => void }) {
  const { text, who } = line;
  const [n, setN] = useState(0);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });

  useEffect(() => {
    let cancelled = false;
    let audio: HTMLAudioElement | null = null;
    let url = "";
    let raf = 0;
    const finish = () => {
      if (cancelled) return;
      setN(text.length);
      setTimeout(() => !cancelled && done.current(), 380);
    };
    // Silent timing, used only if the voice truly cannot load. Subtitles still run so the interview goes on.
    const timed = () => {
      const start = performance.now();
      const tick = () => {
        if (cancelled) return;
        const c = Math.floor(((performance.now() - start) / 1000) * 15);
        if (c >= text.length) finish();
        else {
          setN(c);
          raf = requestAnimationFrame(tick);
        }
      };
      tick();
    };
    if (!voice) timed();
    else
      loadVoice(who, text).then((blob) => {
        if (cancelled) return;
        if (!blob) return timed();
        url = URL.createObjectURL(blob);
        audio = new Audio(url);
        audio.ontimeupdate = () => {
          if (audio && audio.duration) setN(Math.floor(text.length * Math.min(1, (audio.currentTime / audio.duration) * 1.04)));
        };
        audio.onended = finish;
        audio.onerror = () => timed();
        audio.play().catch(() => timed());
      });
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      audio?.pause();
      if (url) URL.revokeObjectURL(url);
    };
  }, [text, who, voice]);

  const cut = (() => {
    const i = text.indexOf(" ", n);
    return i < 0 ? text.length : i;
  })();
  return (
    <p className={cn("text-[21px] font-medium leading-snug tracking-[-0.02em] sm:text-[28px]", !captions && "sr-only")} aria-live="polite">
      <span className="text-fg">{text.slice(0, n === 0 ? 0 : cut)}</span>
      {/* the words not spoken yet stay invisible, so nothing looks pre-written; they only hold the layout still */}
      <span className="invisible" aria-hidden="true">
        {text.slice(n === 0 ? 0 : cut)}
      </span>
    </p>
  );
}

/* ---------------- what Dev says back ---------------- */

const short = (label: string) => label.split(/[,(:]/)[0].trim().toLowerCase();

function reactionFor(g: Graded, style: Config["style"], first: string): string {
  const hit = g.hit.map(short);
  const miss = g.missed.map(short);
  const both = hit.slice(0, 2).join(" and ");
  if (g.score >= 70) return style === "friendly" ? `Nice, ${first}. That was clear. You covered ${both}.` : style === "tough" ? `Okay. Solid on ${both}.` : `Good. You covered ${both}.`;
  if (g.score >= 40) return hit.length ? `Okay. You got ${hit[0]}, but I would have liked to hear ${miss[0] ?? "a bit more depth"}.` : `Okay. I was listening for ${miss[0] ?? "more detail"}.`;
  return style === "tough" ? `That was thin. The key idea was ${miss[0] ?? "the core concept"}.` : `Thanks. That one was light. The idea I was listening for was ${miss[0] ?? "the core concept"}.`;
}

function followFor(q: Question, g: Graded): string {
  if (g.hit.length && g.missed.length) return `You touched on ${short(g.hit[0])}. Can you also talk about ${short(g.missed[0])}?`;
  return q.followUp;
}

function warmReply(text: string): string {
  const t = text.toLowerCase();
  if (/nervous|anxious|scared|worried|tense|stress/.test(t)) return "That's completely normal, most people feel that way. Take a breath. This is practice, and I'm on your side.";
  if (/tired|sleepy|exhaust/.test(t)) return "Fair enough. We'll keep a steady pace.";
  if (/good|great|fine|well|excited|ready|awesome|amazing|confident/.test(t)) return "Great to hear.";
  return "Thanks for sharing that.";
}

type After = { type: "follow" | "next" | "warm"; text: string };

/** A real-feeling interview: full screen, Sen (your coach) introduces Dev (the interviewer), Dev asks and listens, and Sen takes notes on your side. */
export function Room({ cfg, questions, voice, onFinish, onExit }: { cfg: Config; questions: Question[]; voice: boolean; onFinish: (a: Answer[]) => void; onExit: () => void }) {
  const first = useUser().name.split(" ")[0];
  const dev = INTERVIEWER.name;
  const [qi, setQi] = useState(0);
  const [follow, setFollow] = useState(false);
  const [warmup, setWarmup] = useState(true);
  const [queue, setQueue] = useState<Line[]>(() => [
    { who: "sen", text: `Hi ${first}! As you know me, I'm Sen. I'll be right here with you, taking notes the whole time.` },
    { who: "sen", text: `Now let me introduce the interviewer who will take your interview today. Meet ${dev}.` },
    { who: "dev", text: `Hi ${first}, how are you? I'm ${dev}. I'll be taking your interview today for the ${cfg.role.toLowerCase()} role${cfg.company ? ` at ${cfg.company}` : ""}.` },
    { who: "dev", text: "Before we start, how are you feeling?" },
  ]);
  const [li, setLi] = useState(0);
  const [phase, setPhase] = useState<"say" | "answer" | "think">("say");
  const [finishing, setFinishing] = useState(false);
  const [after, setAfter] = useState<After | null>(null);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [draft, setDraft] = useState("");
  const [hinted, setHinted] = useState(false);
  const [hintShown, setHintShown] = useState(false);
  const [firstText, setFirstText] = useState("");
  const [heard, setHeard] = useState("");
  const [captions, setCaptions] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const startedAt = useRef(0);

  const q = questions[qi];
  const dict = useDictation((chunk) => setDraft((d) => `${d}${d && !d.endsWith(" ") ? " " : ""}${chunk}`));
  const toggleRef = useRef(dict.toggle);
  const stopRef = useRef(dict.stop);
  useEffect(() => {
    toggleRef.current = dict.toggle;
    stopRef.current = dict.stop;
  });

  useEffect(() => {
    if (!confirmEnd) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setConfirmEnd(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [confirmEnd]);

  useEffect(() => {
    const id = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // Fetch the next lines ahead of time so there is no gap between speakers.
  useEffect(() => {
    if (voice) queue.forEach((l) => void loadVoice(l.who, l.text));
  }, [queue, voice]);

  // The mic opens by itself when it is your turn, and closes when someone else talks.
  useEffect(() => {
    if (phase === "answer" && dict.supported) {
      const t = setTimeout(() => toggleRef.current(), 350);
      return () => clearTimeout(t);
    }
    if (phase !== "answer") stopRef.current();
  }, [phase, dict.supported]);

  const sayDone = () => {
    if (li < queue.length - 1) return setLi(li + 1);
    if (finishing) return onFinish(answers);
    setPhase("answer");
    startedAt.current = Date.now();
    setDraft("");
    setHintShown(false);
  };

  const submit = () => {
    dict.stop();
    const text = `${draft} ${dict.interim}`.trim();
    if (!text) return;
    setHeard(text);
    if (warmup) {
      setAfter({ type: "warm", text: warmReply(text) });
      setPhase("think");
      return;
    }
    const secs = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    const words = text.split(/\s+/).length;
    let fin: Answer;
    if (!follow) {
      fin = { qid: q.id, text, seconds: secs, hinted };
      setAnswers((a) => [...a.filter((x) => x.qid !== q.id), fin]);
      setFirstText(text);
    } else {
      const prev = answers.find((x) => x.qid === q.id) ?? { qid: q.id, text: firstText, seconds: 0, hinted };
      fin = { ...prev, followUpText: text, seconds: prev.seconds + secs };
      setAnswers((a) => [...a.filter((x) => x.qid !== q.id), fin]);
    }
    const g = scoreAnswer(q, fin, cfg.style);
    if (!follow && (cfg.style !== "friendly" || words < 20) && g.missed.length > 0) setAfter({ type: "follow", text: followFor(q, g) });
    else setAfter({ type: "next", text: reactionFor(g, cfg.style, first) });
    setPhase("think");
  };

  // Dev notes your answer for a moment, then follows up or moves on.
  useEffect(() => {
    if (phase !== "think" || !after) return;
    const t = setTimeout(
      () => {
        setLi(0);
        if (after.type === "warm") {
          setWarmup(false);
          setQueue([
            { who: "dev", text: after.text },
            { who: "dev", text: `Here's how it goes: ${questions.length === 1 ? "one question" : `${questions.length} questions`}, about ${Math.round(questions.length * 4.5)} minutes. Think out loud, it helps me follow your reasoning. If you get stuck, ask for a hint. Ready? Let's begin.` },
            { who: "dev", text: questions[0].text },
          ]);
        } else if (after.type === "follow") {
          setFollow(true);
          setQueue([{ who: "dev", text: after.text }]);
        } else if (qi + 1 >= questions.length) {
          setFinishing(true);
          setQueue([
            { who: "dev", text: after.text },
            { who: "dev", text: `That's all from me, ${first}. Thanks for your time. Sen will take it from here.` },
            { who: "sen", text: `Nice work, ${first}. Give me a moment to go through my notes.` },
          ]);
        } else {
          setQi(qi + 1);
          setFollow(false);
          setFirstText("");
          setHinted(false);
          setQueue([
            { who: "dev", text: after.text },
            { who: "dev", text: questions[qi + 1].text },
          ]);
        }
        setPhase("say");
      },
      after.type === "warm" ? 1100 : 1900,
    );
    return () => clearTimeout(t);
  }, [phase, after, qi, questions, first]);

  // The mic pauses while Sen whispers, and comes back when the hint is closed.
  const hadHint = useRef(false);
  useEffect(() => {
    if (hintShown) hadHint.current = true;
    else if (hadHint.current) {
      hadHint.current = false;
      if (phase === "answer" && dict.supported) toggleRef.current();
    }
  }, [hintShown, phase, dict.supported]);

  const askHint = () => {
    dict.stop();
    if (voice) {
      loadVoice("sen", q.hint, true).then((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = new Audio(url);
        a.volume = 0.5;
        a.onended = () => URL.revokeObjectURL(url);
        a.play().catch(() => URL.revokeObjectURL(url));
      });
    }
    setHinted(true);
    setHintShown(true);
    setAnswers((a) => a.map((x) => (x.qid === q.id ? { ...x, hinted: true } : x)));
  };

  const current = queue[li];
  const speaker: Who = phase === "say" ? current.who : "dev";
  const devState = phase === "say" && current.who === "dev" ? "speaking" : phase === "think" ? "thinking" : phase === "answer" ? "listening" : "idle";
  const senSpeaking = phase === "say" && current.who === "sen";
  const isQuestionLine = phase === "say" && li === queue.length - 1 && !warmup && !finishing;
  const tag = isQuestionLine ? (follow ? "Follow-up" : `Question ${qi + 1} of ${questions.length}`) : warmup && phase !== "say" ? "Warm-up" : "";
  const heardNow = `${draft}${dict.interim ? ` ${dict.interim}` : ""}`.trim();
  const canSend = phase === "answer" && heardNow.length > 0;
  const noting = phase === "answer" && heardNow.length > 0;
  const whispering = hintShown && !warmup && phase === "answer";

  return (
    <div className="fixed inset-0 z-[60] flex h-dvh flex-col bg-canvas">
      {/* top bar */}
      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-2.5">
          <span className="relative inline-flex size-2.5">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger opacity-60 motion-reduce:animate-none" />
            <span className="relative inline-flex size-2.5 rounded-full bg-danger" />
          </span>
          <span className="text-[13px] font-semibold uppercase tracking-[0.07em] text-fg">Live interview</span>
          <span className="hidden text-[13px] text-fg-muted sm:inline">
            {cfg.role}
            {cfg.company ? ` · ${cfg.company}` : ""}
          </span>
        </div>
        <div className="order-3 flex w-full gap-1 sm:order-none sm:w-[min(360px,40%)]" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={qi + 1} aria-label="Interview progress">
          {questions.map((x, i) => (
            <span key={x.id} className={cn("h-1.5 flex-1 rounded-full", i < qi ? "bg-accent" : i === qi && !warmup ? "bg-accent/50" : "bg-accent/15")} />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-subtle px-2.5 py-1 text-[12.5px] font-medium tabular-nums text-fg-muted">
            <Icon icon={Clock01Icon} size={13} /> {fmt(elapsed)}
          </span>
          <button type="button" aria-pressed={captions} aria-label="Subtitles" onClick={() => setCaptions(!captions)} className={cn("inline-flex h-8 items-center rounded-lg px-2.5 text-[12.5px] font-semibold transition-colors", captions ? "bg-accent-soft text-accent-fg" : "text-fg-muted hover:bg-hover")}>
            CC
          </button>
          <button type="button" onClick={() => setConfirmEnd(true)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-danger/30 px-3 text-[13px] font-medium text-danger transition-colors hover:bg-danger/10">
            <Icon icon={Logout01Icon} size={14} /> Finish interview
          </button>
        </div>
      </header>

      <main className="mx-auto flex min-h-0 w-full max-w-[920px] flex-1 flex-col px-4 pb-5 sm:px-6">
        <section className="flex min-h-0 w-full flex-1 flex-col items-center overflow-y-auto text-center">
          {/* the panel: your interviewer and your coach, side by side. Whoever speaks lights up. */}
          <div className="flex w-full flex-1 flex-col items-center justify-center gap-6 py-2">
            <div className="flex w-full items-end justify-center gap-5 sm:gap-9" role="group" aria-label="Interview panel">
              <Person active={speaker === "dev" && !whispering} dim={whispering} bubble={whispering ? <Humming color={DEV_COLOR} /> : null} tint={DEV_COLOR} label={dev} role="Interviewer" status={whispering ? "Humming, not listening" : devState === "speaking" ? "Speaking" : devState === "thinking" ? "Noting your answer" : devState === "listening" ? "Listening" : "Ready"} mode={devState === "speaking" ? "speaking" : devState === "thinking" ? "thinking" : "listening"} stage="size-[170px] sm:size-[230px]">
                <DevMark size={150} state={whispering ? "away" : devState} />
              </Person>
              <Person active={senSpeaking || whispering} lean={whispering} bubble={whispering ? <ThoughtBubble text={q.hint} onClose={() => setHintShown(false)} /> : null} label="Sen" role="Your coach" status={whispering ? "Whispering" : senSpeaking ? "Speaking" : phase === "think" || noting ? "Taking notes" : finishing ? "Reviewing" : "On your side"} mode={senSpeaking ? "speaking" : "listening"} stage="size-[116px] sm:size-[148px]">
                <SenOrb size={senSpeaking ? 100 : 88} state={whispering ? "thinking" : senSpeaking ? "speaking" : phase === "think" ? "thinking" : "idle"} />
              </Person>
            </div>

            <div className="min-h-[116px] w-full max-w-[700px]">
              {phase === "say" && (
                <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">
                  {current.who === "sen" ? "Sen" : dev}
                  {tag ? ` · ${tag}` : ""}
                </p>
              )}
              {phase !== "say" && tag && <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">{`${dev} · ${tag}`}</p>}
              {phase === "say" && <Say key={`${qi}-${follow}-${warmup}-${finishing}-${li}-${current.text}`} line={current} voice={voice} captions={captions} onDone={sayDone} />}
              {phase === "answer" && <p className={cn("text-[21px] font-medium leading-snug tracking-[-0.02em] text-fg sm:text-[28px]", !captions && "sr-only")}>{queue[queue.length - 1].text}</p>}
              {phase === "think" && <p className="text-[17px] italic text-fg-muted">{heard ? `“${heard.length > 150 ? `${heard.slice(0, 150)}…` : heard}”` : "…"}</p>}
            </div>
          </div>

          {/* you + dock */}
          <div className="w-full max-w-[700px] shrink-0 pb-1">
            {phase === "answer" && (
              <div className="iv-rise text-left">
                {/* the glowing brand-blue ring circles the box while Dev is hearing you */}
                <div className="iv-glow" data-on={dict.listening}>
                  <div className={cn("relative rounded-2xl border bg-panel transition-colors", dict.listening ? "border-transparent" : "border-line focus-within:border-accent")}>
                    <div className="flex items-center justify-between px-4 pt-3">
                      <p className="text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Your answer</p>
                      {dict.supported && (
                        <p className={cn("flex items-center gap-2 text-[12.5px] font-medium", dict.listening ? "text-accent-fg" : "text-fg-subtle")} aria-live="polite">
                          <span className="iv-bars" data-on={dict.listening} aria-hidden="true">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <i key={i} />
                            ))}
                          </span>
                          {dict.listening ? "Listening" : "Mic is off"}
                        </p>
                      )}
                    </div>
                    <label className="sr-only" htmlFor="iv-answer">
                      Your answer
                    </label>
                    <textarea
                      id="iv-answer"
                      value={`${draft}${dict.listening && dict.interim ? ` ${dict.interim}` : ""}`}
                      onChange={(e) => setDraft(e.target.value)}
                      onFocus={() => dict.stop()}
                      rows={2}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) submit();
                      }}
                      placeholder={dict.error ?? (warmup ? "Speak, or tap here to type how you're feeling." : "Speak your answer, or tap here to type. Think out loud.")}
                      className="block max-h-[120px] min-h-[52px] w-full resize-none bg-transparent px-4 pb-0.5 pt-1.5 text-[15px] leading-relaxed text-fg outline-none placeholder:text-fg-subtle"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-2.5 pt-0.5">
                      <div className="flex items-center gap-2">
                        {dict.supported && (
                          <button type="button" onClick={() => dict.toggle()} aria-pressed={dict.listening} className={cn("inline-flex h-9 items-center gap-2 rounded-xl px-3 text-[13px] font-medium transition-colors", dict.listening ? "bg-accent-soft text-accent-fg" : "border border-line text-fg-muted hover:bg-hover hover:text-fg")}>
                            <Icon icon={dict.listening ? Mic01Icon : MicOff01Icon} size={16} /> {dict.listening ? "Mute" : "Speak"}
                          </button>
                        )}
                        {!warmup && (
                          <button type="button" onClick={askHint} disabled={hinted} className="inline-flex h-9 items-center gap-2 rounded-xl px-3 text-[13px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-50">
                            <Icon icon={Idea01Icon} size={16} /> Hint
                          </button>
                        )}
                      </div>
                      <button type="button" onClick={submit} disabled={!canSend} className="btn-primary inline-flex h-9 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold">
                        I&apos;m done
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {confirmEnd && (
        <div className="fixed inset-0 z-10 grid place-items-center bg-scrim px-4" onClick={() => setConfirmEnd(false)}>
          <div role="dialog" aria-modal="true" aria-labelledby="iv-finish-title" onClick={(e) => e.stopPropagation()} className="w-full max-w-[400px] rounded-3xl border border-line bg-elevated p-6 text-center animate-pop">
            <div className="mx-auto w-fit">
              <SenOrb size={52} state="idle" />
            </div>
            <h2 id="iv-finish-title" className="mt-3 text-[20px] font-semibold tracking-[-0.025em] text-fg">
              {answers.length ? "Finish the interview?" : "Leave the interview?"}
            </h2>
            <p className="mx-auto mt-1.5 max-w-[34ch] text-[14px] leading-relaxed text-fg-muted">
              {answers.length
                ? `You've answered ${answers.length} of ${questions.length} ${questions.length === 1 ? "question" : "questions"}. Sen will go through the notes and build your scorecard.`
                : "You haven't answered anything yet, so there's no scorecard to show."}
            </p>
            <div className="mt-6 flex gap-3">
              <button type="button" autoFocus onClick={() => setConfirmEnd(false)} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                Keep going
              </button>
              <button type="button" onClick={() => (answers.length ? onFinish(answers) : onExit())} className={cn("inline-flex h-11 flex-1 items-center justify-center rounded-xl text-[14px] font-semibold", answers.length ? "btn-primary" : "bg-danger text-white")}>
                {answers.length ? "See my results" : "Leave"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** Dev hums with his eyes closed while Sen whispers, so it is plain he cannot hear. */
function Humming({ color }: { color: string }) {
  return (
    <span className="pointer-events-none absolute right-[8%] top-[6%]" style={{ color }} aria-hidden="true">
      <span className="iv-note text-[18px]" style={{ animationDelay: "0s" }}>♪</span>
      <span className="iv-note text-[14px]" style={{ animationDelay: "0.8s", left: 14 }}>♫</span>
      <span className="iv-note text-[16px]" style={{ animationDelay: "1.6s", left: 2 }}>♪</span>
    </span>
  );
}

// A soft, scalloped cloud outline. `norm` gives 0 to 1 coordinates for a CSS clip-path.
function cloudPath(w: number, h: number, norm: boolean) {
  const N = 17;
  const cx = w / 2;
  const cy = h / 2;
  const rx = w / 2 - 16;
  const ry = h / 2 - 16;
  const pts = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 - Math.PI / 2;
    const k = 1 + 0.05 * Math.sin(i * 2.3) + 0.03 * Math.cos(i * 1.1);
    return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)] as const;
  });
  const f = (x: number, y: number) => (norm ? `${(x / w).toFixed(4)} ${(y / h).toFixed(4)}` : `${x.toFixed(1)} ${y.toFixed(1)}`);
  let d = `M ${f(...pts[0])}`;
  for (let i = 0; i < N; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % N];
    const r = Math.hypot(x2 - x1, y2 - y1) * 0.6;
    d += ` A ${norm ? `${(r / w).toFixed(4)} ${(r / h).toFixed(4)}` : `${r.toFixed(1)} ${r.toFixed(1)}`} 0 0 1 ${f(x2, y2)}`;
  }
  return `${d} Z`;
}

const CLOUD_W = 250;
const CLOUD_H = 168;

/** Sen's whispered hint: a soft glassy cloud that opens up and to the right, the way Sen's own thinking bubbles point. */
function ThoughtBubble({ text, onClose }: { text: string; onClose: () => void }) {
  const id = useId().replace(/:/g, "");
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t = setTimeout(() => setN(text.length), 0);
      return () => clearTimeout(t);
    }
    let timer: ReturnType<typeof setInterval> | undefined;
    const t = setTimeout(() => {
      timer = setInterval(() => setN((v) => Math.min(text.length, v + 1)), 34);
    }, 1000);
    return () => {
      clearTimeout(t);
      if (timer) clearInterval(timer);
    };
  }, [text]);
  return (
    <div className="pointer-events-none absolute bottom-[70%] right-[-20px] z-10 sm:left-[50%] sm:right-auto" role="status">
      <div className="iv-thought relative" style={{ width: CLOUD_W, height: CLOUD_H, maxWidth: "86vw" }}>
        <svg width="0" height="0" className="absolute" aria-hidden="true">
          <clipPath id={`${id}c`} clipPathUnits="objectBoundingBox">
            <path d={cloudPath(CLOUD_W, CLOUD_H, true)} />
          </clipPath>
        </svg>
        {/* the glass: a soft blur and a pale blue fill, cut to the cloud's shape */}
        <div className="absolute inset-0" style={{ clipPath: `url(#${id}c)`, background: "rgb(142 178 255 / 0.05)", backdropFilter: "blur(10px) saturate(1.2)", WebkitBackdropFilter: "blur(10px) saturate(1.2)" }} />
        {/* the outline, in the same blue as Sen's thinking dots */}
        <svg viewBox={`0 0 ${CLOUD_W} ${CLOUD_H}`} className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
          <path d={cloudPath(CLOUD_W, CLOUD_H, false)} fill="none" stroke="rgb(125 150 238 / 0.75)" strokeWidth="1.6" strokeLinejoin="round" />
        </svg>
        <div className="pointer-events-auto absolute inset-0 flex flex-col justify-center px-[42px] py-[30px] text-left">
          <p className="text-[10.5px] font-semibold tracking-[0.02em] text-fg-subtle">shh… a small nudge</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-fg">
            {text.slice(0, n)}
            <span className="invisible" aria-hidden="true">
              {text.slice(n)}
            </span>
          </p>
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="text-[10.5px] text-fg-subtle">Costs a few points</span>
            <button type="button" onClick={onClose} className="rounded-md px-1.5 py-0.5 text-[11.5px] font-medium text-accent-fg transition-colors hover:bg-accent-soft">
              Got it
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/** One person on the stage, no card. The speaker gets rings and a lit name pill. */
function Person({ active, tint, label, role, status, mode, stage, bubble, dim = false, lean = false, rings = true, children }: { active: boolean; tint?: string; label: string; role: string; status: string; mode: string; stage: string; bubble?: React.ReactNode; dim?: boolean; lean?: boolean; rings?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn("iv-enter flex flex-col items-center transition-[opacity,filter] duration-500", dim && "opacity-60 saturate-50")}>
      <div className={cn("iv-stage relative", stage)} data-mode={active ? mode : "idle"} style={tint ? ({ ["--iv-c" as string]: tint } as React.CSSProperties) : undefined}>
        {rings && active && mode !== "listening" && (
          <>
            <span className="iv-ring" /> <span className="iv-ring" /> <span className="iv-ring" />
          </>
        )}
        <span className={cn("relative transition-transform duration-500", active ? "scale-100" : "scale-[0.92] opacity-90", lean && "iv-lean")}>{children}</span>
        {bubble}
      </div>
      <p className={cn("mt-3 inline-flex items-center gap-2 rounded-full px-3 py-1 text-[13.5px] font-semibold tracking-[-0.01em] transition-colors duration-300", active ? (tint ? "" : "bg-accent-soft text-accent-fg") : "bg-subtle text-fg")} style={active && tint ? { background: `color-mix(in srgb, ${tint} 14%, transparent)`, color: `color-mix(in srgb, ${tint} 72%, #000)` } : undefined}>
        {label}
        <span className={cn("text-[12px] font-medium opacity-70", !active && "text-fg-subtle")}>{role}</span>
      </p>
      <p className="mt-1.5 flex h-5 items-center gap-2 text-[12.5px] text-fg-muted" aria-live="polite">
        <span className={cn("iv-bars", !tint && "text-accent")} style={tint ? { color: tint } : undefined} data-on={active} aria-hidden="true">
          {Array.from({ length: 5 }).map((_, i) => (
            <i key={i} />
          ))}
        </span>
        {status}
      </p>
    </div>
  );
}
