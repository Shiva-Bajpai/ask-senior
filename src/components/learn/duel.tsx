"use client";

import { Cancel01Icon, Sword01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { ALL_LESSONS, FRIENDS, type Question } from "@/lib/learn/dsa";
import { learn } from "@/lib/learn/progress";
import { currentUser } from "@/lib/user";
import { Avatar, Icon } from "../ui";

const ROUNDS = 5;
const ROUND_MS = 15000;

type Plan = { at: number; correct: boolean };

function pool(): Question[] {
  return ALL_LESSONS.filter((l) => l.module.open).flatMap((l) => l.quiz);
}

function pickRounds(): Question[] {
  const all = pool();
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.slice(0, ROUNDS);
}

type Phase = "lobby" | "countdown" | "play" | "reveal" | "result";

export function DuelModal({ onClose, onReview }: { onClose: () => void; onReview?: (missed: string[]) => void }) {
  const [phase, setPhase] = useState<Phase>("lobby");
  const [rivals, setRivals] = useState<string[]>(["aarav"]);
  const [count, setCount] = useState(3);
  const [round, setRound] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [mine, setMine] = useState<{ pts: number; ok: boolean }[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [plans, setPlans] = useState<Record<string, Plan[]>>({});
  const startedAt = useRef(0);
  const recorded = useRef(false);

  const chosen = FRIENDS.filter((f) => rivals.includes(f.id));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  const begin = () => {
    setQuestions(pickRounds());
    const p: Record<string, Plan[]> = {};
    for (const f of chosen) {
      p[f.id] = Array.from({ length: ROUNDS }, () => ({
        at: 2500 + Math.random() * 8500 * (1.25 - f.skill),
        correct: Math.random() < f.skill,
      }));
    }
    setPlans(p);
    setMine([]);
    setRound(0);
    recorded.current = false;
    setCount(3);
    setPhase("countdown");
  };

  useEffect(() => {
    if (phase !== "countdown") return;
    const t = setTimeout(() => {
      if (count > 0) return setCount((c) => c - 1);
      startedAt.current = Date.now();
      setElapsed(0);
      setPicked(null);
      setPhase("play");
    }, 800);
    return () => clearTimeout(t);
  }, [phase, count]);

  const finishRound = (n: number | null, at: number) => {
    const q = questions[round];
    const ok = n === q.answer;
    const pts = ok ? 100 + Math.round(((ROUND_MS - at) / ROUND_MS) * 50) : 0;
    setPicked(n ?? -1);
    setMine((m) => [...m, { pts, ok }]);
    setPhase("reveal");
  };

  useEffect(() => {
    if (phase !== "play") return;
    const id = setInterval(() => {
      const e = Date.now() - startedAt.current;
      setElapsed(e);
      if (e >= ROUND_MS) {
        clearInterval(id);
        finishRound(null, ROUND_MS);
      }
    }, 100);
    return () => clearInterval(id);
    // finishRound reads current round state; the timer restarts every phase change
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round]);

  useEffect(() => {
    if (phase !== "reveal") return;
    const t = setTimeout(() => {
      if (round + 1 >= ROUNDS) setPhase("result");
      else {
        setRound((r) => r + 1);
        startedAt.current = Date.now();
        setElapsed(0);
        setPicked(null);
        setPhase("play");
      }
    }, 1500);
    return () => clearTimeout(t);
  }, [phase, round]);

  const botScore = (id: string, upTo: number, nowMs?: number) =>
    (plans[id] ?? []).slice(0, upTo).reduce((s, p, i) => {
      const finished = i < upTo - 1 || nowMs === undefined || nowMs >= p.at;
      return s + (p.correct && finished ? 100 + Math.round(((ROUND_MS - p.at) / ROUND_MS) * 50) : 0);
    }, 0);

  const myTotal = mine.reduce((s, m) => s + m.pts, 0);
  const board = useMemo(() => {
    const done = phase === "result" ? ROUNDS : phase === "reveal" ? round + 1 : round + 1;
    const rows = [
      { id: "me", name: "You", initials: currentUser.initials, src: currentUser.avatar, pts: myTotal, answered: mine.length },
      ...chosen.map((f) => {
        const upTo = done;
        const pts = botScore(f.id, upTo, phase === "play" ? elapsed : undefined);
        const answered = (plans[f.id] ?? []).slice(0, upTo).filter((p, i) => i < upTo - 1 || phase !== "play" || elapsed >= p.at).length;
        return { id: f.id, name: f.name.split(" ")[0], initials: f.initials, src: undefined as string | undefined, pts, answered };
      }),
    ];
    return rows;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, round, elapsed, mine, plans, rivals]);

  const sorted = [...board].sort((a, b) => b.pts - a.pts);
  const won = sorted[0]?.id === "me";

  useEffect(() => {
    if (phase === "result" && !recorded.current) {
      recorded.current = true;
      learn.duel(won);
    }
  }, [phase, won]);

  const q = questions[round];
  const left = Math.max(0, ROUND_MS - elapsed);

  return (
    <div className="fixed inset-0 z-[55] grid place-items-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim" />
      <div role="dialog" aria-modal="true" aria-label="Quiz duel" className="relative flex max-h-full w-full max-w-[560px] animate-pop flex-col overflow-hidden rounded-3xl border border-line bg-elevated shadow-pop">
        <header className="flex items-center justify-between border-b border-line px-5 py-3.5">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-fg">
            <span className="grid size-7 place-items-center rounded-lg bg-accent-soft text-accent-fg">
              <Icon icon={Sword01Icon} size={16} />
            </span>
            Quiz duel
          </p>
          <button type="button" onClick={onClose} aria-label="Close duel" className="grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={18} />
          </button>
        </header>

        <div className="thin-scroll min-h-0 overflow-y-auto p-5">
          {phase === "lobby" && (
            <div>
              <h2 className="text-[22px] font-semibold tracking-[-0.025em] text-fg">Race a friend on what you just learned</h2>
              <p className="mt-1.5 max-w-[46ch] text-[14px] text-fg-muted">
                {ROUNDS} questions from the lessons you&apos;ve unlocked, {ROUND_MS / 1000} seconds each. Right answers earn points, faster ones earn more.
              </p>
              <p className="mb-2 mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Pick who to play (up to 2)</p>
              <ul className="flex flex-col gap-1.5">
                {FRIENDS.map((f) => {
                  const on = rivals.includes(f.id);
                  return (
                    <li key={f.id}>
                      <button
                        type="button"
                        disabled={!f.online}
                        aria-pressed={on}
                        onClick={() => setRivals((r) => (on ? r.filter((x) => x !== f.id) : r.length < 2 ? [...r, f.id] : [...r.slice(1), f.id]))}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition-colors disabled:opacity-50",
                          on ? "border-accent bg-accent-soft/50" : "border-line hover:border-line-strong",
                        )}
                      >
                        <Avatar initials={f.initials} size={34} />
                        <span className="min-w-0 flex-1">
                          <span className="block text-[14px] font-medium text-fg">{f.name}</span>
                          <span className="flex items-center gap-1.5 text-[12px] text-fg-subtle">
                            <span className={cn("size-1.5 rounded-full", f.online ? "bg-success" : "bg-line-strong")} />
                            {f.online ? "Online now" : "Offline"}
                          </span>
                        </span>
                        {on && (
                          <span className="grid size-5 place-items-center rounded-full bg-accent text-on-accent">
                            <Icon icon={Tick02Icon} size={12} strokeWidth={3} />
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-3 text-[12px] text-fg-subtle">Friends shown are sample data. Live matchmaking arrives with Community.</p>
              <button
                type="button"
                disabled={!rivals.length}
                onClick={begin}
                className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-fg text-[14.5px] font-medium text-panel transition-[opacity,transform] hover:opacity-90 active:scale-[0.99] disabled:opacity-25"
              >
                Start duel
              </button>
            </div>
          )}

          {phase === "countdown" && (
            <div className="grid place-items-center py-16">
              <p key={count} className="animate-pop text-[88px] font-semibold leading-none tracking-[-0.05em] text-fg">{count || "Go"}</p>
              <p className="mt-4 text-[13.5px] text-fg-subtle">Round 1 of {ROUNDS}</p>
            </div>
          )}

          {(phase === "play" || phase === "reveal") && q && (
            <div>
              <Scoreboard rows={board} />
              <div className="mt-5 flex items-center justify-between text-[12px] font-medium text-fg-subtle">
                <span>Round {round + 1} of {ROUNDS}</span>
                <span className={cn("tabular-nums", left < 4000 && phase === "play" && "text-danger")}>{(left / 1000).toFixed(1)}s</span>
              </div>
              <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-hover">
                <div className={cn("h-full rounded-full", left < 4000 ? "bg-danger" : "bg-accent")} style={{ width: `${(left / ROUND_MS) * 100}%`, transition: "width 100ms linear" }} />
              </div>
              <h3 className="mt-4 text-[17px] font-semibold leading-snug text-fg">{q.q}</h3>
              {q.code && <pre className="mt-3 overflow-x-auto rounded-xl bg-subtle px-3.5 py-3 font-mono text-[12.5px] leading-relaxed text-fg">{q.code}</pre>}
              <div className="mt-4 grid gap-2">
                {q.options.map((o, n) => {
                  const rev = phase === "reveal";
                  const isAnswer = n === q.answer;
                  return (
                    <button
                      key={o}
                      type="button"
                      disabled={rev}
                      onClick={() => finishRound(n, elapsed)}
                      className={cn(
                        "rounded-xl border px-4 py-3 text-left text-[14.5px] transition-colors",
                        !rev && "border-line text-fg hover:border-accent hover:bg-accent-soft/50",
                        rev && isAnswer && "border-success bg-success/10 text-fg",
                        rev && picked === n && !isAnswer && "border-danger/50 bg-danger/[0.06]",
                        rev && !isAnswer && picked !== n && "border-line text-fg-subtle",
                      )}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              {phase === "reveal" && picked === -1 && <p className="mt-3 text-[13px] text-danger">Time&apos;s up.</p>}
            </div>
          )}

          {phase === "result" && (
            <div>
              <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Final result</p>
              <h2 className="mt-1 text-[26px] font-semibold tracking-[-0.03em] text-fg">
                {won ? "You won the duel." : `${sorted[0].name} took this one.`}
              </h2>
              <p className="mt-1 text-[14px] text-fg-muted">
                {won ? "+30 XP. " : "+10 XP for playing. "}
                You got {mine.filter((m) => m.ok).length} of {ROUNDS} right.
              </p>
              <ol className="mt-5 flex flex-col gap-2">
                {sorted.map((r, i) => (
                  <li key={r.id} className={cn("flex items-center gap-3 rounded-xl border px-3.5 py-2.5", i === 0 ? "border-tier-master/50 bg-tier-master/[0.08]" : "border-line")}>
                    <span className="w-4 text-[13px] font-semibold tabular-nums text-fg-subtle">{i + 1}</span>
                    <Avatar initials={r.initials} src={r.src} size={30} />
                    <span className="flex-1 text-[14px] font-medium text-fg">{r.name}</span>
                    <span className="text-[14px] font-semibold tabular-nums text-fg">{r.pts}</span>
                  </li>
                ))}
              </ol>
              <div className="mt-5 grid gap-2 sm:grid-cols-2">
                <button type="button" onClick={begin} className="h-10 rounded-xl border border-line text-[14px] font-medium text-fg transition-colors hover:border-line-strong hover:bg-hover">
                  Rematch
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onReview?.(questions.filter((_, i) => !mine[i]?.ok).map((x) => x.q));
                    onClose();
                  }}
                  className="h-10 rounded-xl bg-fg text-[14px] font-medium text-panel transition-opacity hover:opacity-90"
                >
                  Review misses with Sen
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Scoreboard({ rows }: { rows: { id: string; name: string; initials: string; src?: string; pts: number; answered: number }[] }) {
  return (
    <ul className="flex flex-col gap-2">
      {rows.map((r) => (
        <li key={r.id} className="flex items-center gap-3">
          <Avatar initials={r.initials} src={r.src} size={26} />
          <span className="w-14 truncate text-[13px] font-medium text-fg">{r.name}</span>
          <span className="flex flex-1 gap-1" aria-label={`${r.answered} of ${ROUNDS} answered`}>
            {Array.from({ length: ROUNDS }, (_, i) => (
              <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i < r.answered ? (r.id === "me" ? "bg-accent" : "bg-tier-expert") : "bg-hover")} />
            ))}
          </span>
          <span className="w-12 text-right text-[13px] font-semibold tabular-nums text-fg">{r.pts}</span>
        </li>
      ))}
    </ul>
  );
}
