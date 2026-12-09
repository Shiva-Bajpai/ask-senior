"use client";

import { ArrowRight01Icon, BookOpen01Icon, Delete02Icon, Idea01Icon, PlusSignIcon, Quiz01Icon, Refresh01Icon, Target02Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import { l2 } from "@/lib/learn2/store";
import { SenLive } from "../sen-live";
import { Icon } from "../ui";
import { StreamText } from "../learn2/stream";
import type { Room } from "./data";
import "../learn2/learn2.css";

type Card = { q: string; a: string };
type Bank = { goals: string[]; hint: string; explain: string; cards: Card[] };

/** What Sen knows about each room's topic. Scripted for now; this is the shape an LLM call will fill in. */
const BANK: Record<string, Bank> = {
  "night-owls": {
    goals: ["Trace BFS on a 5-node graph by hand", "Solve Number of Islands", "Explain BFS vs DFS in one sentence"],
    hint: "Ask yourself: do I need the **shortest path**, or just to visit everything? Shortest path on an unweighted graph means BFS. Before coding, write down what \"visited\" means for this problem.",
    explain: "**BFS** visits neighbours level by level using a **queue**, like ripples in water. **DFS** goes as deep as it can using a **stack** (or recursion), then backs up. Both touch every node once, so both are O(V + E).",
    cards: [
      { q: "Which structure drives BFS?", a: "A queue. First in, first out." },
      { q: "Why does a graph search need a visited set?", a: "Cycles. Without it you loop forever." },
      { q: "Shortest path in an unweighted graph?", a: "BFS. The first time you reach a node is the shortest." },
    ],
  },
  "dp-bootcamp": {
    goals: ["Write the plain recursion first", "Add a memo keyed by (row, col)", "State the time complexity"],
    hint: "Write the brute-force recursion first. Then ask: **which inputs repeat?** Those repeating inputs are your memo key.",
    explain: "**Memoisation** means remembering answers. If a function is called again with the same arguments, return the stored answer instead of recomputing. It turns exponential recursion into polynomial.",
    cards: [
      { q: "What makes a problem a DP candidate?", a: "Overlapping subproblems and optimal substructure." },
      { q: "Memo key for paths on a grid?", a: "(row, col)." },
      { q: "Complexity with memo on an m by n grid?", a: "O(m · n). Each cell is solved once." },
    ],
  },
  "cf-div2": {
    goals: ["Write what problem C actually asks", "Find the first wrong assumption", "Submit a fix"],
    hint: "Before reading the editorial, write the **smallest input where your idea fails**. That input usually shows the missing case.",
    explain: "**Upsolving** is solving the problems you could not during the contest, after it ends. The skill is finding the gap in your thinking, not copying the answer.",
    cards: [
      { q: "First move on Wrong Answer, test 2?", a: "Shrink to the smallest failing input." },
      { q: "Why read the constraints first?", a: "They tell you the complexity you are aiming for." },
      { q: "What is a counter-example?", a: "An input where your claim is false." },
    ],
  },
  "placement-hr": {
    goals: ["Write one STAR story", "Answer \"tell me about yourself\" in 60 seconds", "Sketch a URL shortener"],
    hint: "Use **STAR**: Situation, Task, Action, Result. Spend most of your words on Action and Result.",
    explain: "A good interview answer is a **story with a result**, not a list of skills. Pick one real moment, say what **you** did, and end with a number or an outcome.",
    cards: [
      { q: "What does STAR stand for?", a: "Situation, Task, Action, Result." },
      { q: "First step of any system design question?", a: "Clarify requirements and scale." },
      { q: "Where should most of your words go?", a: "Action and Result." },
    ],
  },
  "os-sem": {
    goals: ["Revise the 4 deadlock conditions", "Solve one scheduling numerical", "Attempt a past paper question"],
    hint: "For scheduling numericals, **draw the Gantt chart first**. Waiting time and turnaround time then read straight off it.",
    explain: "A **deadlock** is when processes wait on each other forever. It needs all four: mutual exclusion, hold and wait, no preemption, and circular wait. Break any one and it cannot happen.",
    cards: [
      { q: "Four conditions for deadlock?", a: "Mutual exclusion, hold and wait, no preemption, circular wait." },
      { q: "Which scheduler minimises average waiting time?", a: "SJF, shortest job first." },
      { q: "What is starvation?", a: "A process that never gets the resource it needs." },
    ],
  },
  "morning-run": {
    goals: ["Pick one problem", "Solve it in 25 minutes", "Write the pattern in one line"],
    hint: "Start with brute force and say its complexity out loud. Then ask which **pattern** removes the repeated work.",
    explain: "A good morning problem is **one pattern, done properly**. Solve it, then write the idea in one line so you can spot it again.",
    cards: [
      { q: "Two pointers works best on what?", a: "Sorted arrays, or pair and window problems." },
      { q: "Why say the brute-force complexity first?", a: "It shows what you are trying to beat." },
      { q: "What do you write after solving?", a: "The pattern, in one line." },
    ],
  },
};

const FALLBACK = (topic: string): Bank => ({
  goals: [`Finish ${topic}`, "Solve one problem on it", "Explain it in your own words"],
  hint: "Break it down. What is the **smallest version** of this problem you can solve by hand?",
  explain: `Let's make **${topic}** simple: say the idea in one sentence, then try it on the smallest example.`,
  cards: [{ q: `What is ${topic} in one sentence?`, a: "Say it in your own words, then check your notes." }],
});

type Turn = { id: number; label: string; text: string; goals?: string[] };

type Saved = { recapDone: string[]; turns: Turn[] };
const storeKey = (room: string) => `as-room-sen-v1:${room}`;
function loadSaved(room: string): Saved {
  try {
    const raw = localStorage.getItem(storeKey(room));
    if (raw) return { recapDone: [], turns: [], ...JSON.parse(raw) };
  } catch {}
  return { recapDone: [], turns: [] };
}
function writeSaved(room: string, v: Saved) {
  try {
    localStorage.setItem(storeKey(room), JSON.stringify({ recapDone: v.recapDone.slice(-20), turns: v.turns.filter((t) => t.text).slice(-24) }));
  } catch {}
}

type CmdName = "hint" | "explain" | "quiz" | "recap" | "goals" | "clear";
const COMMANDS: { name: CmdName; icon: IconSvgElement; desc: string }[] = [
  { name: "hint", icon: Idea01Icon, desc: "A nudge, not the answer" },
  { name: "explain", icon: BookOpen01Icon, desc: "The idea in plain words" },
  { name: "quiz", icon: Quiz01Icon, desc: "One quick question" },
  { name: "recap", icon: Refresh01Icon, desc: "2-minute recap of this block" },
  { name: "goals", icon: Target02Icon, desc: "Goals Sen suggests" },
  { name: "clear", icon: Delete02Icon, desc: "Clear this chat" },
];

/** Sen inside the room: it knows the topic and the phase, and acts on both. */
export function SenTab({ room, phase, block, goals, onAddGoal }: { room: Room; phase: "focus" | "break"; block: number; goals: string[]; onAddGoal: (t: string) => void }) {
  const bank = BANK[room.id] ?? FALLBACK(room.topic);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [text, setText] = useState("");
  const [recap, setRecap] = useState<"auto" | "on" | "off">("off");
  const [loaded, setLoaded] = useState(false);
  const [doneBlocks, setDoneBlocks] = useState<string[]>([]);
  const [recapKey, setRecapKey] = useState(0);
  const [cmdIdx, setCmdIdx] = useState(0);
  const scroller = useRef<HTMLDivElement>(null);
  const idRef = useRef(0);
  const quizIdx = useRef(0);
  const stick = () => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight, behavior: "smooth" });
  };

  const ask = (label: string, answer: string, suggest?: string[]) => {
    if (busy) return;
    setBusy(true);
    const id = ++idRef.current;
    setTurns((t) => [...t, { id, label, text: "" }]);
    setTimeout(() => {
      setTurns((t) => t.map((x) => (x.id === id ? { ...x, text: answer, goals: suggest } : x)));
      setBusy(false);
    }, 700);
  };

  const quizMe = (label = "Quiz me") => {
    const c = bank.cards[quizIdx.current++ % bank.cards.length];
    ask(label, `Quick one: **${c.q}**\n\nThink first. Answer: ${c.a}`);
  };

  const showRecap = loaded && (recap === "on" || (recap === "auto" && phase === "break" && !doneBlocks.includes(`${block}`)));
  const recapPending = phase === "break" && !doneBlocks.includes(`${block}`);
  const empty = loaded && turns.length === 0 && !showRecap;
  const clear = () => {
    setTurns([]);
    quizIdx.current = 0;
  };

  const run = (name: CmdName) => {
    setText("");
    setCmdIdx(0);
    if (name === "hint") ask("/hint", bank.hint);
    else if (name === "explain") ask("/explain", bank.explain);
    else if (name === "quiz") quizMe("/quiz");
    else if (name === "recap") {
      setRecapKey((k) => k + 1);
      setRecap("on");
      scroller.current?.scrollTo({ top: 0, behavior: "smooth" });
    } else if (name === "goals") ask("/goals", "Here are three goals for this block. Tap one to add it to your goals.", bank.goals);
    else clear();
  };

  // When the recap is finished it steps aside and leaves a one-line summary in the chat.
  const finishRecap = (kept: number, total: number) => {
    setDoneBlocks((d) => (d.includes(`${block}`) ? d : [...d, `${block}`]));
    setRecap("off");
    const id = ++idRef.current;
    setTurns((t) => [...t, { id, label: "2-minute recap", text: kept === total ? `Recap done. You remembered all ${total}, nothing to revise.` : `Recap done. You remembered ${kept} of ${total}. The rest are saved for another go.` }]);
  };

  // Slash menu: type "/" to list commands, keep typing to filter.
  const slash = text.startsWith("/") && !text.includes(" ");
  const matches = slash ? COMMANDS.filter((c) => c.name.startsWith(text.slice(1).toLowerCase())) : [];
  const menuOpen = slash && matches.length > 0;
  const activeIdx = Math.min(cmdIdx, Math.max(0, matches.length - 1));

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!menuOpen) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCmdIdx((activeIdx + 1) % matches.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCmdIdx((activeIdx - 1 + matches.length) % matches.length);
    } else if (e.key === "Enter" || e.key === "Tab") {
      e.preventDefault();
      run(matches[activeIdx].name);
    } else if (e.key === "Escape") {
      e.preventDefault();
      setText("");
    }
  };

  // Free-form questions are answered right here, in the room, from what Sen knows about this topic.
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (menuOpen) return run(matches[activeIdx].name);
    const q = text.trim();
    if (!q || busy) return;
    setText("");
    const l = q.toLowerCase();
    const c = bank.cards[quizIdx.current++ % bank.cards.length];
    const answer = /quiz|test me|question/.test(l)
      ? `Quick one: **${c.q}**\n\nThink first. Answer: ${c.a}`
      : /stuck|hint|help|how do i|where do i/.test(l)
        ? bank.hint
        : `${bank.explain}\n\nIf you tell me where exactly you got stuck, I can narrow it down.`;
    ask(q, answer);
  };

  // Pick up where you left off: the chat, and whether this block's recap is already done.
  useEffect(() => {
    const v = loadSaved(room.id);
    idRef.current = v.turns.reduce((m, t) => Math.max(m, t.id), 0);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTurns(v.turns);
    setDoneBlocks(v.recapDone);
    setRecap("auto");
    setLoaded(true);
  }, [room.id]);

  useEffect(() => {
    if (!loaded) return;
    writeSaved(room.id, { recapDone: doneBlocks, turns });
  }, [turns, doneBlocks, loaded, room.id]);

  useEffect(() => {
    stick();
  }, [turns]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      {!empty && (
        <div className="shrink-0 border-b border-line px-3.5 py-3">
          <div className="flex items-center gap-3">
            <SenLive size={34} mood={phase === "break" ? "happy" : "focus"} />
            <p className="text-[14px] leading-snug text-fg-muted">
              {recapPending ? (
                <>Nice block. Try a <b className="font-semibold text-fg">2-minute recap</b>, or keep going if you like.</>
              ) : phase === "break" ? (
                <>Nice block. <b className="font-semibold text-success">Recap done.</b> I&apos;m here if you want to keep going.</>
              ) : (
                <>I&apos;m with you on <b className="font-semibold text-fg">{room.topic}</b>.</>
              )}
            </p>
          </div>
        </div>
      )}
      <div ref={scroller} className="thin-scroll flex flex-1 flex-col overflow-y-auto p-3.5 [&>*]:shrink-0">
        {empty && (
          <div className="l2-rise m-auto flex max-w-[240px] flex-col items-center py-6 text-center">
            <SenLive size={68} mood={phase === "break" ? "happy" : "focus"} />
            <p className="mt-4 text-[16px] font-semibold tracking-[-0.015em] text-fg">
              {phase === "break" ? "Nice block." : <>I&apos;m with you on {room.topic}.</>}
            </p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg-muted">
              Ask me anything, or type{" "}
              <kbd className="mx-0.5 inline-grid h-5 min-w-5 place-items-center rounded-md border border-line-strong bg-subtle px-1 font-mono text-[12px] font-medium text-fg">/</kbd> for commands.
            </p>
          </div>
        )}
        {showRecap && <Recap key={recapKey} cards={bank.cards} onFinish={finishRecap} />}
        {(
          <>
            {turns.length > 0 && (
              <div className={cn(showRecap && "mt-4")}>
                <div className={cn("mb-2 flex items-center justify-between", showRecap && "border-t border-line pt-3")}>
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Conversation</p>
                  <button
                    type="button"
                    onClick={clear}
                    disabled={busy}
                    className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-[12px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-50"
                  >
                    <Icon icon={Delete02Icon} size={13} /> Clear
                  </button>
                </div>
                <ul className="flex flex-col gap-3">
                  {turns.map((t) => (
                    <li key={t.id} className="flex flex-col gap-2">
                      <span className="self-end rounded-2xl rounded-br-md bg-subtle px-3 py-1.5 text-[13px] text-fg ring-1 ring-line">{t.label}</span>
                      <div className="rounded-2xl rounded-bl-md bg-accent-soft/50 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-fg">
                        {t.text ? <StreamText text={t.text} onTick={stick} /> : <span className="text-fg-subtle">Thinking…</span>}
                        {t.goals && t.text && (
                          <ul className="mt-2.5 flex flex-col gap-1">
                            {t.goals.map((g) => {
                              const added = goals.includes(g);
                              return (
                                <li key={g}>
                                  <button
                                    type="button"
                                    disabled={added}
                                    onClick={() => onAddGoal(g)}
                                    className={cn("group flex w-full items-center gap-2.5 rounded-lg bg-panel/70 px-2.5 py-2 text-left text-[13px] ring-1 ring-line transition-colors", added ? "text-fg-subtle" : "text-fg hover:bg-panel hover:ring-line-strong")}
                                  >
                                    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full", added ? "bg-success/15 text-success" : "bg-subtle text-fg-muted group-hover:bg-accent-soft group-hover:text-accent-fg")}>
                                      <Icon icon={added ? Tick02Icon : PlusSignIcon} size={12} strokeWidth={2.6} />
                                    </span>
                                    <span className="min-w-0 flex-1">{g}</span>
                                  </button>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>

      <form onSubmit={submit} className="relative border-t border-line p-3">
        {menuOpen && (
          <ul id="sen-commands" role="listbox" aria-label="Sen commands" className="l2-rise absolute inset-x-3 bottom-full z-10 mb-1.5 overflow-hidden rounded-xl border border-line bg-elevated p-1 shadow-pop">
            {matches.map((c, k) => (
              <li key={c.name} role="option" aria-selected={k === activeIdx}>
                <button
                  type="button"
                  onMouseEnter={() => setCmdIdx(k)}
                  onClick={() => run(c.name)}
                  className={cn("flex h-8 w-full items-center gap-2 rounded-lg px-2 text-left transition-colors", k === activeIdx && "bg-hover")}
                >
                  <Icon icon={c.icon} size={14} className="shrink-0 text-fg-muted" />
                  <span className="text-[12.5px] font-medium text-fg">/{c.name}</span>
                  <span className="min-w-0 flex-1 truncate text-[12px] text-fg-subtle">{c.desc}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <label className="relative block">
          <span className="sr-only">Ask Sen about this room. Type slash for commands.</span>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setCmdIdx(0);
            }}
            onKeyDown={onKey}
            placeholder="Ask Sen, or type / for commands"
            role="combobox"
            aria-controls="sen-commands"
            aria-expanded={menuOpen}
            aria-autocomplete="list"
            className="h-10 w-full rounded-xl border border-line bg-canvas pl-3 pr-10 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
          />
          <button type="submit" disabled={!text.trim()} aria-label="Send to Sen" className="absolute right-1.5 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded-lg bg-fg text-panel transition-opacity hover:opacity-90 disabled:bg-subtle disabled:text-fg-subtle">
            <Icon icon={ArrowRight01Icon} size={14} strokeWidth={2.4} />
          </button>
        </label>
      </form>
    </div>
  );
}

function Label({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">{children}</p>
      {right}
    </div>
  );
}

/** Break-time recap: flip a card, say if you had it. The ones you didn't go to Revise. */
function Recap({ cards, onFinish }: { cards: Card[]; onFinish: (kept: number, total: number) => void }) {
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [again, setAgain] = useState(0);
  const done = i >= cards.length;
  const finish = useRef(onFinish);
  useEffect(() => {
    finish.current = onFinish;
  });
  useEffect(() => {
    if (!done) return;
    const t = setTimeout(() => finish.current(cards.length - again, cards.length), 2200);
    return () => clearTimeout(t);
  }, [done, again, cards.length]);

  const rate = (gotIt: boolean) => {
    if (!gotIt) {
      l2.addNote(`${cards[i].q} ${cards[i].a}`);
      setAgain((n) => n + 1);
    }
    setShown(false);
    setI((n) => n + 1);
  };

  return (
    <section aria-label="2-minute recap">
      <Label right={<span className="text-[12px] tabular-nums text-fg-subtle">{done ? "Done" : `${i + 1} of ${cards.length}`}</span>}>2-minute recap</Label>
      <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-raised">
        <div className="flex gap-1 px-4 pt-4" aria-hidden="true">
          {cards.map((_, k) => (
            <span key={k} className={cn("h-1 flex-1 rounded-full transition-colors", k < i || done ? "bg-success" : k === i ? "bg-accent" : "bg-subtle")} />
          ))}
        </div>

        {done ? (
          <div className="l2-rise flex flex-col items-center px-4 pb-5 pt-4 text-center">
            <span className="grid size-10 place-items-center rounded-full bg-success/12 text-success">
              <Icon icon={Tick02Icon} size={20} strokeWidth={2.4} />
            </span>
            <p className="mt-2.5 text-[15px] font-semibold text-fg">{again === 0 ? "You had all of them" : `${cards.length - again} of ${cards.length} remembered`}</p>
            <p className="mt-0.5 text-[13px] leading-snug text-fg-muted">{again === 0 ? "Nothing to revise from this block." : `${again} saved to Revise for another go.`}</p>
          </div>
        ) : (
          <div className="px-4 pb-4 pt-3.5">
            <p className="min-h-[44px] text-[16px] font-semibold leading-snug tracking-[-0.015em] text-fg">{cards[i].q}</p>
            <div className={cn("mt-3 flex min-h-[64px] items-center rounded-xl px-3.5 py-2.5 text-[13.5px] leading-relaxed", shown ? "l2-rise bg-accent-soft/60 text-fg" : "border border-dashed border-line-strong text-fg-subtle")}>
              {shown ? cards[i].a : "Think about it first, then check."}
            </div>
            <div className="mt-3 h-10">
              {shown ? (
                <div className="grid h-full grid-cols-2 gap-2">
                  <button type="button" onClick={() => rate(false)} className="rounded-xl border border-line text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                    Again later
                  </button>
                  <button type="button" onClick={() => rate(true)} className="rounded-xl bg-success/12 text-[13.5px] font-semibold text-success transition-colors hover:bg-success/20">
                    Got it
                  </button>
                </div>
              ) : (
                <button type="button" onClick={() => setShown(true)} className="btn-tactile h-full w-full rounded-xl text-[14px] font-semibold">
                  Show answer
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
