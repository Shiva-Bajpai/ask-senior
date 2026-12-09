"use client";

/* eslint-disable react-hooks/refs -- refs are only read inside event handlers (advance/ask/doAction); the rule can't see through the closures. */

import { ArrowUpRight01Icon, PlayIcon, ArrowExpand01Icon, ArrowLeft01Icon, ArrowRight01Icon, AiBrain01Icon, Bookmark01Icon, BookOpen01Icon, Brain02Icon, Cancel01Icon, FastForwardIcon, HelpCircleIcon, Idea01Icon, InformationCircleIcon, MapsIcon, Notebook01Icon, SparklesIcon, Sword01Icon, Target01Icon, Tick02Icon, ZapIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { notFound, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { findLesson, type Block } from "@/lib/learn/dsa";
import { lessonReply, type LessonAction, type SenAction, type SenLessonContext } from "@/lib/learn/sen-bridge";
import { CONCEPTS, CONCEPT_BY_ID, LESSON_CONCEPTS, conceptForLesson } from "@/lib/learn2/graph";
import { CALIBRATION, CONFIRM, HINTS, beatsFor, explainLine } from "@/lib/learn2/session";
import { resume as saved, type Snap } from "@/lib/learn2/resume";
import { learn } from "@/lib/learn/progress";
import { l2, useL2 } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { VideoBlock } from "../learn/blocks";
import { VideoSlot } from "./video-slot";
import { DuelModal } from "../learn/duel";
import { Quiz, type QuizProgress } from "../learn/quiz";
import { ArrayViz, BigOViz, TwoPointerViz, WindowViz } from "../learn/vizzes";
import { Icon } from "../ui";
import { BrainGraph, ZoomBtn } from "./brain-graph";
import { Composer, type Chip, type Command } from "./composer";
import { NotesPanel } from "./notes-panel";
import { RecallOverlay } from "./recall-overlay";
import { keyTerms, recallPrompts, type RecallPrompt } from "@/lib/learn2/recall";
import { normalizeLang, sendToPlayground } from "@/lib/learn2/playground-seed";
import { runnerEnabled, runRemote } from "@/lib/run/client";
import { CodeEditor } from "../playground/code-editor";
import { LangMenu } from "../playground/playground-view";
import { LANG_BY_ID, LANGS, type LangId } from "../playground/templates";
import { PROBLEMS } from "@/lib/practice/data";
import { SenOrb } from "./sen-orb";
import { SenBubble, YouBubble } from "./thread";
import "./learn2.css";

type Widget =
  | { t: "calibrate" }
  | { t: "viz"; kind: "bigo" | "array" | "twoptr" | "window" }
  | { t: "predict"; block: Extract<Block, { t: "predict" }> }
  | { t: "code"; lang: string; code: string; caption?: string }
  | { t: "video"; block: Extract<Block, { t: "video" }> }
  | { t: "videoslot" }
  | { t: "quiz"; questions: import("@/lib/learn/dsa").Question[] }
  | { t: "wrap"; score: number };

type Item =
  | { id: number; k: "you"; text: string }
  | { id: number; k: "sen"; text?: string; steps?: string[]; widget?: Widget; then?: "advance" | "restore"; delay?: number; mood?: "cheer"; step?: number };

type Await = "none" | "calibrate" | "continue" | "predict" | "quiz" | "done";

const util = { bottomGap: 140 };

/** What learners have answered inside widgets, so a session that is closed and reopened shows it as it was. */
type Memo = { get: (id: number, key: string) => unknown; set: (id: number, key: string, value: unknown) => void };
const MemoCtx = createContext<Memo | null>(null);

function usePersisted<T>(id: number, key: string, init: T) {
  const ctx = useContext(MemoCtx);
  const [v, setV] = useState<T>(() => (ctx?.get(id, key) as T | undefined) ?? init);
  useEffect(() => {
    ctx?.set(id, key, v);
  }, [ctx, id, key, v]);
  return [v, setV] as const;
}

/** Name a "learn" step after what it teaches, so the plan doesn't read Learn, Learn, Learn. */
function learnLabel(text: string) {
  const heading = text.match(/^\*\*([^*\n]+)\*\*$/m)?.[1] ?? text.match(/(?:Watch out|Tip|Between us): \*\*([^*]+?)\.?\*\*/)?.[1];
  if (!heading) return "Learn";
  const t = heading.trim().replace(/[.:]$/, "");
  return t.length > 30 ? `${t.slice(0, 28)}…` : t;
}

export function SessionView({ slug }: { slug: string }) {
  const found = findLesson(slug);
  if (!found) notFound();
  return <Session key={slug} slug={slug} />;
}

function Session({ slug }: { slug: string }) {
  const { lesson, module: mod, next } = findLesson(slug)!;
  const router = useRouter();
  const state = useL2();
  const beats = useMemo(() => beatsFor(lesson), [lesson]);
  const mainId = conceptForLesson(slug) ?? "big-o";
  const main = CONCEPT_BY_ID[mainId];
  const lc = LESSON_CONCEPTS[slug];

  const [items, setItems] = useState<Item[]>([]);
  const [awaiting, setAwaiting] = useState<Await>("none");
  const [replyChips, setReplyChips] = useState<SenAction[]>([]);
  const [progress, setProgress] = useState(0);
  const [pulse, setPulse] = useState(0);
  const [toast, setToast] = useState<{ key: number; text: string } | null>(null);
  const [rail, setRail] = useState(false);
  const [big, setBig] = useState(false);
  const [sel, setSel] = useState<{ text: string; x: number; y: number } | null>(null);
  const [recall, setRecall] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [duel, setDuel] = useState(false);
  // What Sen made of you at each step, written once the step is done. Index 0 is calibration, then one per beat.
  const [stepNotes, setStepNotes] = useState<Record<number, string>>({});
  const [openNote, setOpenNote] = useState<number | null>(null);
  // Steps you chose to skip. Skipping is never final: they stay one tap away.
  const [skippedSteps, setSkippedSteps] = useState<number[]>([]);

  const idc = useRef(0);
  const cursor = useRef(0);
  const skipText = useRef(false);
  const started = useRef(false);
  const resume = useRef<Await>("continue");
  const moves = useRef<Record<string, { from: number; to: number }>>({});
  const scroller = useRef<HTMLDivElement>(null);
  const pinned = useRef(true); // following the bottom of the thread; turns off only when the learner scrolls up themselves
  const thread = useRef<HTMLDivElement>(null);
  const score = useRef(0);
  const lastStep = useRef(0); // label index of the step on screen
  const asksInStep = useRef(0);
  const delivered = useRef(new Set<number>([0])); // step numbers already on screen (0 = calibrate)
  const linesInStep = useRef(0);
  const memo = useRef<Record<string, Record<string, unknown>>>({});
  const restored = useRef(new Set<number>()); // thread items brought back from a previous visit: shown at once, never re-run
  const latest = useRef<Snap | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const flush = useCallback(() => {
    clearTimeout(saveTimer.current);
    if (latest.current && latest.current.items.length > 0) saved.save({ ...latest.current, at: Date.now() });
  }, []);
  const memoApi = useMemo<Memo>(
    () => ({
      get: (id, key) => memo.current[id]?.[key],
      set: (id, key, value) => {
        (memo.current[id] ??= {})[key] = value;
        if (latest.current) latest.current.memo = memo.current;
        clearTimeout(saveTimer.current);
        saveTimer.current = setTimeout(flush, 350);
      },
    }),
    [flush],
  );

  const ctx: SenLessonContext = useMemo(
    () => ({ slug, title: lesson.title, moduleTitle: mod.title, topic: main.label.toLowerCase(), hasPractice: !!lesson.practice, nextTitle: next?.title ?? null }),
    [slug, lesson, mod, main, next],
  );

  const stick = useCallback((force = false) => {
    const el = scroller.current;
    if (!el) return;
    if (force) pinned.current = true;
    if (force || pinned.current || el.scrollHeight - el.scrollTop - el.clientHeight < util.bottomGap + 200) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, []);

  const note = useCallback((i: number, text: string) => setStepNotes((n) => (n[i] ? n : { ...n, [i]: text })), []);

  const push = useCallback(
    (it: Omit<Extract<Item, { k: "sen" }>, "id"> | Omit<Extract<Item, { k: "you" }>, "id">) => {
      setItems((cur) => [...cur, { ...it, id: ++idc.current } as Item]);
      setAwaiting("none");
      setReplyChips([]);
      requestAnimationFrame(() => stick(true));
    },
    [stick],
  );

  const bump = useCallback(
    (id: string, d: number, why?: string) => {
      const { prev, next: n } = l2.bump(id, d, why);
      const m = moves.current[id];
      moves.current[id] = { from: m?.from ?? prev, to: n };
      setPulse((p) => p + 1);
      if (why) setToast({ key: ++idc.current, text: `${CONCEPT_BY_ID[id].label}  ${Math.round(prev * 100)}% → ${Math.round(n * 100)}%` });
    },
    [],
  );

  // Put one step of the lesson on screen. `back` = you asked for it from the list, so the lesson picks up where it was afterwards.
  const deliverBeat = useCallback(
    (b: ReturnType<typeof beatsFor>[number], idx: number, back: boolean) => {
      delivered.current.add(idx);
      lastStep.current = idx;
      setSkippedSteps((s) => s.filter((x) => x !== idx));
      const more = { step: idx, ...(back ? { then: "restore" as const } : {}) };
      if (b.k === "text") {
        push({ k: "sen", text: b.text, steps: ["Hmm, what should come next", "Drafting it in plain words"], ...(b.video ? { widget: { t: "video" as const, block: b.video } } : {}), ...more });
        bump(mainId, 0.035);
      } else if (b.k === "viz") push({ k: "sen", text: b.lead, steps: ["Sketching something you can poke at"], widget: { t: "viz", kind: b.kind }, ...more });
      else if (b.k === "predict") push({ k: "sen", text: b.lead, steps: ["Hunting for a good question"], widget: { t: "predict", block: b.block }, ...more });
      else if (b.k === "code") push({ k: "sen", text: b.lead, steps: ["Pulling up the code"], widget: { t: "code", lang: b.lang, code: b.code, caption: b.caption }, ...more });
      else if (b.k === "video") push({ k: "sen", text: b.lead, steps: ["Searching for a short, good video"], widget: { t: "video", block: b.block }, ...more });
      else if (b.k === "slot") push({ k: "sen", text: b.lead, steps: ["Setting aside a spot for a video"], widget: { t: "videoslot" }, ...more });
      else push({ k: "sen", text: "Last step. Three questions, no timer. I'm watching how you think, not just what you pick.", steps: ["Thinking up three fair questions", "Writing them out"], widget: { t: "quiz", questions: b.questions }, ...more });
    },
    [push, bump, mainId],
  );

  const advance = useCallback(() => {
    // Close out the step we're leaving: say what I made of how it went.
    const leaving = lastStep.current;
    if (leaving > 0) {
      const kind = beats[leaving - 1]?.k;
      const asks = asksInStep.current;
      const lines = linesInStep.current;
      note(
        leaving,
        kind === "text"
          ? asks > 0
            ? `You asked ${asks === 1 ? "a question" : `${asks} questions`} here, so this didn't land the first time. I treated it as still forming and will bring it back later.`
            : "No questions here, and you moved on at a good pace. I read that as it clicking."
          : kind === "viz"
            ? "This was a hands-on one. I can't see how you played with it, so I'm judging by how you do on the next check, not by how long you spent."
            : kind === "code"
              ? lines > 0
                ? `You asked me to walk through ${lines === 1 ? "a line" : `${lines} lines`}. That tells me you read code carefully instead of skimming it.`
                : "You went through the code without needing a walkthrough. I'll test it in the quiz."
              : kind === "video"
                ? "Optional step. Watched or skipped, both are fine: I only count what you can do."
                : "Done.",
      );
    }
    asksInStep.current = 0;
    linesInStep.current = 0;
    let b = beats[cursor.current++];
    for (;;) {
      if (b && delivered.current.has(cursor.current)) b = beats[cursor.current++]; // already shown (you jumped here from the list)
      else if (b && skipText.current && b.k === "text") {
        note(cursor.current, "Skipped because you told me you already know this. If the next check shows otherwise, I'll circle back.");
        setSkippedSteps((s) => (s.includes(cursor.current) ? s : [...s, cursor.current]));
        b = beats[cursor.current++];
      } else break;
    }
    if (!b) return;
    setProgress(cursor.current);
    if (b.k === "predict" || b.k === "quiz") skipText.current = false;
    deliverBeat(b, cursor.current, false);
  }, [beats, note, deliverBeat]);

  // Open the session with a calibration question.
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const snap = saved.load(slug);
    if (snap && !snap.done && snap.items.length > 1) {
      // Pick up exactly where the learner left: the thread, the answers, and the place in the lesson.
      const its = snap.items as Item[];
      idc.current = snap.idc;
      cursor.current = snap.cursor;
      score.current = snap.score;
      lastStep.current = snap.lastStep;
      skipText.current = snap.skipText;
      delivered.current = new Set(snap.delivered);
      resume.current = snap.resume as Await;
      memo.current = snap.memo ?? {};
      restored.current = new Set(its.map((i) => i.id));
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time restore of a saved session on mount
      setItems(its);
      setProgress(snap.progress);
      setStepNotes(snap.stepNotes ?? {});
      setSkippedSteps(snap.skippedSteps ?? []);
      const last = its[its.length - 1];
      if (snap.awaiting !== "none") setAwaiting(snap.awaiting as Await);
      else if (last.k === "sen" && last.then === "advance") setTimeout(() => advance(), 0);
      else if (last.k === "sen" && last.widget) setAwaiting(last.widget.t === "calibrate" ? "calibrate" : last.widget.t === "predict" ? "predict" : last.widget.t === "quiz" ? "quiz" : last.widget.t === "wrap" ? "done" : "continue");
      else setAwaiting(snap.resume === "none" ? "continue" : (snap.resume as Await));
      requestAnimationFrame(() => stick(true));
      return;
    }
    const name = state.profile?.name ?? currentUser.name.split(" ")[0];
    const known = state.mastery[mainId] ?? 0;
    const lead = known >= 0.05 ? `Welcome back, ${name}. You're already around ${Math.round(known * 100)}% on ${main.label}, so I'll build on that.` : `Hey ${name}. Today: **${lesson.title}**. ${lesson.summary}`;
    setItems([{ id: ++idc.current, k: "sen", text: `${lead}\n\n${CALIBRATION.default.q}`, steps: ["Reading your map", "Hmm, where should we start"], widget: { t: "calibrate" }, step: 0 }]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep the latest picture of the session, and write it shortly after anything changes (and when the tab is hidden or closed).
  useEffect(() => {
    latest.current = {
      slug,
      title: lesson.title,
      module: mod.title,
      total: beats.length,
      items,
      idc: idc.current,
      cursor: cursor.current,
      progress,
      stepNotes,
      skippedSteps,
      delivered: [...delivered.current],
      skipText: skipText.current,
      score: score.current,
      lastStep: lastStep.current,
      awaiting,
      resume: resume.current,
      memo: memo.current,
      at: Date.now(),
      done: items.some((i) => i.k === "sen" && i.widget?.t === "wrap"),
    };
    clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(flush, 350);
  }, [slug, lesson.title, mod.title, beats.length, items, progress, stepNotes, skippedSteps, awaiting, flush]);

  useEffect(() => {
    const hide = () => document.visibilityState === "hidden" && flush();
    window.addEventListener("pagehide", flush);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("pagehide", flush);
      document.removeEventListener("visibilitychange", hide);
      flush();
    };
  }, [flush]);

  const settle = (it: Extract<Item, { k: "sen" }>) => {
    if (it.then === "advance") return advance();
    if (it.then === "restore") return setAwaiting(resume.current);
    const w = it.widget;
    if (!w) return setAwaiting("continue");
    setAwaiting(w.t === "calibrate" ? "calibrate" : w.t === "predict" ? "predict" : w.t === "quiz" ? "quiz" : w.t === "wrap" ? "done" : "continue");
    requestAnimationFrame(() => stick(true));
  };

  const calibrate = (id: "new" | "some" | "know", label: string) => {
    push({ k: "you", text: label });
    if (id === "know") skipText.current = true;
    note(0, id === "new" ? "You said you'd never met this, so I'm starting from the very first idea and keeping each step small." : id === "some" ? "You said it's fuzzy, so I'm keeping the basics short and spending the time on the gaps." : "You said you could explain it. I'm skipping the warm-up and testing that, and I'll slow down if I overestimated.");
    bump(mainId, id === "know" ? 0.3 : id === "some" ? 0.12 : 0.03, id === "know" ? `Told Sen they already know ${main.label}.` : undefined);
    const reply =
      id === "new"
        ? "No problem. We'll start from the very first idea and go one small step at a time."
        : id === "some"
          ? "Perfect. I'll keep the basics short and spend our time on the fuzzy parts."
          : "Then I'll skip the warm-up and go straight to checking it. If I've overestimated you, we'll slow down.";
    setTimeout(() => push({ k: "sen", text: reply, steps: ["Thinking about how you learn", "Adjusting the lesson to you"], then: "advance" }), 250);
  };

  const onPredict = (firstTry: boolean | null) => {
    note(lastStep.current, firstTry === true ? "You called it on the first try. That's reasoning, not luck, so I moved this concept up." : firstTry === false ? "You needed a second try. The retry matters more than the miss, so I'll bring back a cousin of this question later." : "This one tripped you up, and it does that to most people. I marked it to revisit instead of reading much into it.");
    if (firstTry === true) {
      bump(mainId, 0.12, `Got a prediction right first try in ${lesson.title}.`);
      push({ k: "sen", text: `${CONFIRM[Math.floor(Math.random() * CONFIRM.length)]} You reasoned it, you didn't guess it. That moves ${main.label} up.`, steps: ["Checking your reasoning"], delay: 350, mood: "cheer" });
    } else if (firstTry === false) {
      bump(mainId, 0.05, `Needed a second try in ${lesson.title}.`);
      push({ k: "sen", text: "Got there. The retry matters more than the miss. I'll bring a cousin of this question back later so it sticks.", steps: ["Noting where it slipped", "Writing myself a reminder"], delay: 350 });
    } else {
      bump(mainId, -0.02, `Shaky on a prediction in ${lesson.title}. Will revisit.`);
      push({ k: "sen", text: "That one trips most people up, so don't read much into it. I've marked it to revisit. Say \"explain it differently\" if you want another angle right now.", steps: ["Noting where it slipped", "Writing myself a reminder"], delay: 350 });
    }
  };

  const finishQuiz = (s: number) => {
    score.current = s;
    note(lastStep.current, s === 3 ? "Clean sweep. You can use this, not just recognise it." : s === 2 ? "One slip. I know exactly which idea to bring back, so we'll fix that one." : "Rough patch, and useful: now I know what to revisit instead of guessing.");
    bump(mainId, s * 0.06 + (s === 3 ? 0.1 : 0), `Quiz ${s}/3 on ${lesson.title}.`);
    lc?.also.forEach((id) => bump(id, 0.03));
    l2.finishLesson(slug);
    learn.finishQuiz(slug, s); // the Bootcamps pages read completion and scores from this store
    setProgress(beats.length + 1);
    push({
      k: "sen",
      text: s === 3 ? `Clean sweep. ${lesson.title} is yours.` : s === 2 ? `Solid. One slip, and I know exactly which idea to bring back.` : `Rough patch, and that's useful: now I know what to revisit instead of guessing.`,
      steps: ["Updating your map", "Checking what this unlocks"],
      widget: { t: "wrap", score: s },
      mood: s >= 2 ? "cheer" : undefined,
    });
  };

  const doAction = (a: LessonAction) => {
    if (a.kind === "quiz") {
      cursor.current = beats.length - 1;
      skipText.current = false;
      advance();
    } else if (a.kind === "next" && next) router.push(`/learn/session/${next.slug}`);
    else if (a.kind === "practice" && lesson.practice) router.push(practiceHref ?? lesson.practice.href);
    else if (a.kind === "note") {
      l2.addNote(a.text, mainId);
      push({ k: "sen", text: "Saved to your notes. It'll show up in My learning too.", delay: 250, then: "restore" });
    } else if (a.kind === "video") {
      const v = lesson.blocks.find((b) => b.t === "video");
      if (v && v.t === "video") push({ k: "sen", text: "Here's the one I'd watch.", delay: 300, widget: { t: "video", block: v }, then: "restore" });
      else push({ k: "sen", text: "No video for this one.", delay: 250, then: "restore" });
    } else if (a.kind === "duel") {
      setDuel(true);
      push({ k: "sen", text: "Duel on. Come back when you're done and we'll pick up where we were.", delay: 250, then: "restore" });
    }
  };

  // The lesson's practice problem, as the real problem page (not just the problem list).
  const practiceTitle = lesson.practice?.title.toLowerCase() ?? "";
  const practiceHit = practiceTitle ? PROBLEMS.find((p) => practiceTitle.startsWith(p.title.toLowerCase())) : undefined;
  const practiceHref = practiceHit ? `/practice/problems/${practiceHit.id}` : lesson.practice?.href;

  const play = (code: string, lang: string) => {
    sendToPlayground({ code, lang, title: lesson.title, from: `/learn/session/${slug}` });
    router.push("/practice/playground");
  };

  // Bring back everything that was skipped, in order.
  const revisitSkipped = () => {
    const idxs = [...skippedSteps].sort((a, b) => a - b);
    if (!idxs.length) return;
    resume.current = awaiting === "calibrate" ? "continue" : awaiting === "none" ? resume.current : awaiting;
    push({ k: "you", text: "Go back to what I skipped" });
    idxs.forEach((idx, n) => {
      const b = beats[idx - 1];
      if (b?.k === "text") push({ k: "sen", text: b.text, steps: n === 0 ? ["Pulling up what we skipped"] : undefined, delay: 350, then: n === idxs.length - 1 ? "restore" : undefined });
      setStepNotes((m) => ({ ...m, [idx]: "You skipped this, then came back to it. Going back is how it sticks, so I'll count it." }));
    });
    setSkippedSteps([]);
  };

  // "Explain this part": find where the selection lives in the lesson and answer about THAT, not a generic hint-first reply.
  const askAbout = (picked: string) => {
    asksInStep.current += 1;
    if (awaiting !== "none") resume.current = awaiting === "calibrate" ? "continue" : awaiting;
    const plain = (t: string) => t.replace(/\*\*/g, "").replace(/\s+/g, " ");
    const want = plain(picked).toLowerCase();
    const short = picked.length > 90 ? `${picked.slice(0, 88)}…` : picked;
    push({ k: "you", text: `Explain this: “${short}”` });

    let text: string;
    const code = beats.find((b) => b.k === "code" && plain(b.code).toLowerCase().includes(want.split(" ")[0] ?? "")) as Extract<(typeof beats)[number], { k: "code" }> | undefined;
    const inCode = code && code.code.split("\n").some((l) => plain(l).toLowerCase().includes(want.slice(0, 20)));
    if (inCode && code) {
      const lines = code.code.split("\n").filter((l) => plain(l).toLowerCase().includes(want.slice(0, 20)) || want.includes(plain(l).trim().toLowerCase())).slice(0, 4);
      text = (lines.length ? lines : [picked]).map((l, n) => `**${l.trim()}**\n${explainLine(l, n + 1)}`).join("\n\n");
    } else {
      const holder = beats.map((b) => (b.k === "text" ? b.text : b.k === "predict" ? `${b.block.q} ${b.block.why}` : b.k === "code" || b.k === "viz" || b.k === "video" || b.k === "slot" ? b.lead : "")).find((t) => plain(t).toLowerCase().includes(want));
      const sentence = holder ? plain(holder).split(/(?<=[.!?])\s+/).find((x) => x.toLowerCase().includes(want.slice(0, 30))) : undefined;
      text = [
        sentence && sentence.toLowerCase() !== want ? `That's from: “${sentence}”` : null,
        `In plain words: this is part of **${main.label}**, ${main.blurb.charAt(0).toLowerCase()}${main.blurb.slice(1)}`,
        `Want it another way, an example, or shall I save it to your notes?`,
      ]
        .filter(Boolean)
        .join("\n\n");
    }
    push({ k: "sen", text, steps: ["Finding that in the lesson", "Putting it in plain words"], then: "restore" });
    setTimeout(
      () =>
        setReplyChips([
          { label: "Explain it differently", prompt: "Explain it another way" },
          { label: "Show me an example", prompt: "Show me a worked example" },
          { label: "Save to my notes", do: { kind: "note", text: picked.slice(0, 280) } },
        ]),
      0,
    );
  };

  // Any step in "This session" is a door: shown ones scroll into view, missed or later ones open right now, and the lesson carries on from where it was.
  const goTo = (i: number) => {
    setRail(false);
    const el = document.getElementById(`step-${i}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      el.classList.remove("l2-flash");
      void el.offsetWidth;
      el.classList.add("l2-flash");
      return;
    }
    const b = beats[i - 1];
    if (!b || i === 0) return;
    if (awaiting !== "none") resume.current = awaiting === "calibrate" ? "continue" : awaiting;
    deliverBeat(b, i, true);
  };

  const ask = (text: string) => {
    asksInStep.current += 1;
    if (awaiting !== "none") resume.current = awaiting === "calibrate" ? "continue" : awaiting;
    push({ k: "you", text });
    const q = text.toLowerCase();
    if (/skip|already know|know this|too easy/.test(q) && awaiting !== "done") {
      skipText.current = true;
      push({ k: "sen", text: "Fair enough. Skipping ahead to the next check. If it's too hard, say so and we'll rewind.", steps: ["Searching for the next check"], then: "advance" });
      return;
    }
    const r = lessonReply(/slow|confus|lost|don'?t get|didn'?t get|again/.test(q) ? "Explain it another way" : text, ctx);
    push({ k: "sen", text: r.text, steps: ["Looking at where you are in the lesson", "Hmm, how would a senior say this", "Writing it out"], then: r.auto ? undefined : "restore" });
    setTimeout(() => {
      setReplyChips(r.actions);
      if (r.auto) setTimeout(() => doAction(r.auto!), 1400);
    }, 0);
  };

  // Keep the newest thing in view. Anything that makes the thread taller (Sen typing, a widget appearing, a card opening) follows the bottom,
  // unless the learner has scrolled up on purpose to read something.
  useEffect(() => {
    const box = scroller.current;
    const content = thread.current;
    if (!box || !content) return;
    const near = () => box.scrollHeight - box.scrollTop - box.clientHeight < 120;
    const afterUser = () => requestAnimationFrame(() => (pinned.current = near()));
    const onScroll = () => {
      if (near()) pinned.current = true; // reaching the bottom again re-pins
    };
    const ro = new ResizeObserver(() => {
      if (pinned.current) box.scrollTop = box.scrollHeight;
    });
    ro.observe(content);
    box.addEventListener("scroll", onScroll, { passive: true });
    box.addEventListener("wheel", afterUser, { passive: true });
    box.addEventListener("touchmove", afterUser, { passive: true });
    box.addEventListener("keydown", afterUser);
    box.addEventListener("pointerup", afterUser); // dragging the scrollbar
    return () => {
      ro.disconnect();
      box.removeEventListener("scroll", onScroll);
      box.removeEventListener("wheel", afterUser);
      box.removeEventListener("touchmove", afterUser);
      box.removeEventListener("keydown", afterUser);
      box.removeEventListener("pointerup", afterUser);
    };
  }, []);

  // Select any text in the lesson and ask Sen about exactly that.
  useEffect(() => {
    const read = (e?: Event) => {
      if ((e?.target as HTMLElement | null)?.closest?.("[data-ask-selection]")) return; // clicking the pill must not re-read (and lose) the selection
      const s = window.getSelection();
      const t = s?.toString().replace(/\s+/g, " ").trim() ?? "";
      const root = thread.current;
      if (!s || s.rangeCount === 0 || t.length < 3 || !root || !s.anchorNode || !root.contains(s.anchorNode) || !s.focusNode || !root.contains(s.focusNode)) return setSel(null);
      const r = s.getRangeAt(0).getBoundingClientRect();
      if (!r.width && !r.height) return setSel(null);
      setSel({ text: t.slice(0, 400), x: r.left + r.width / 2, y: r.top });
    };
    const soon = (e: Event) => void setTimeout(() => read(e), 0); // let the browser finish the selection first
    const clear = () => setSel(null);
    document.addEventListener("mouseup", soon);
    document.addEventListener("keyup", soon);
    document.addEventListener("touchend", soon);
    const box = scroller.current;
    box?.addEventListener("scroll", clear, { passive: true });
    return () => {
      document.removeEventListener("mouseup", soon);
      document.removeEventListener("keyup", soon);
      document.removeEventListener("touchend", soon);
      box?.removeEventListener("scroll", clear);
    };
  }, []);

  const busy = awaiting === "none";

  const prompts = useMemo(() => recallPrompts(lesson), [lesson]);
  const [recallFrom, setRecallFrom] = useState(0);
  const [customPrompts, setCustomPrompts] = useState<RecallPrompt[] | null>(null);
  const suggestions = useMemo(() => [lesson.summary, ...lesson.blocks.flatMap((b) => (b.t === "callout" ? [`${b.title}. ${b.text}`] : []))], [lesson]);
  const orderedPrompts = useMemo(() => (recallFrom ? [...prompts.slice(recallFrom), ...prompts.slice(0, recallFrom)] : prompts), [prompts, recallFrom]);

  // Commands that talk in the thread: the user's line, then Sen's answer, then the lesson picks up where it was.
  const say = (you: string, text: string) => {
    if (busy) return;
    resume.current = awaiting === "calibrate" ? "continue" : awaiting;
    push({ k: "you", text: you });
    push({ k: "sen", text, steps: ["Thinking about where you are", "Putting it simply"], then: "restore" });
  };

  const commands: Command[] = [
    { id: "recall", hint: "Quiz me from memory. Everything else blurs away.", icon: Brain02Icon, run: () => (setRecallFrom(0), setRecall(true)) },
    { id: "teach", hint: "Teach it back to Sen. Type it or say it out loud.", icon: Target01Icon, run: () => (setRecallFrom(Math.max(0, prompts.length - 1)), setRecall(true)) },
    { id: "duel", hint: "Challenge a friend to a quick quiz.", icon: Sword01Icon, run: () => setDuel(true) },
    { id: "notes", hint: "Open your notes. Write one, or dictate it.", icon: Notebook01Icon, run: () => setNotesOpen(true) },
    { id: "notebook", hint: "Open the full notebook and write properly.", icon: BookOpen01Icon, run: () => router.push("/learn/notebook") },
    { id: "note", arg: "your note", hint: "Save a quick note without leaving the chat.", icon: Bookmark01Icon, run: (a) => (l2.addNote(a, mainId), setToast({ key: ++idc.current, text: "Saved to your notes" })) },
    {
      id: "save",
      hint: "Save Sen's last message to your notes.",
      icon: Bookmark01Icon,
      run: () => {
        const last = [...items].reverse().find((i) => i.k === "sen" && i.text);
        if (last && last.k === "sen" && last.text) {
          l2.addNote(last.text.replace(/\*\*/g, "").slice(0, 400), mainId);
          setToast({ key: ++idc.current, text: "Saved to your notes" });
        }
      },
    },
    { id: "summary", hint: "The whole lesson in four lines.", icon: BookOpen01Icon, run: () => say("Summarise this for me", `${lesson.summary}\n\nIf you remember one thing: **${lesson.title}** is about ${main.label.toLowerCase()}. Say /recall and I'll check it stuck.`) },
    { id: "hint", hint: "A nudge without the answer.", icon: Idea01Icon, run: () => ask("Give me a hint") },
    { id: "example", hint: "A worked example.", icon: ZapIcon, run: () => ask("Show me a worked example") },
    { id: "eli5", hint: "Explain it like I'm twelve.", icon: HelpCircleIcon, run: () => ask("Explain it another way, like I'm twelve") },
    { id: "skip", hint: "I already know this. Jump to the next check.", icon: FastForwardIcon, run: () => ask("I already know this, skip ahead") },
    { id: "map", hint: "Open Sen's map of you.", icon: MapsIcon, run: () => setBig(true) },
  ];
  const chips: Chip[] = [];
  if (awaiting === "continue") {
    chips.push({ label: "Continue", primary: true, onPick: () => advance() });
    chips.push({ label: "Explain it differently", onPick: () => ask("Explain it another way") });
    chips.push({ label: "Show me an example", onPick: () => ask("Show me a worked example") });
    chips.push({ label: "I know this, skip ahead", onPick: () => ask("I already know this, skip ahead") });
    if (skippedSteps.length) chips.push({ label: "Go back to what I skipped", onPick: revisitSkipped });
  }
  if (awaiting === "predict") chips.push({ label: "Give me a hint", onPick: () => ask("Give me a hint") });
  if (awaiting === "done") {
    if (next) chips.push({ label: `Next: ${next.title}`, primary: true, onPick: () => router.push(`/learn/session/${next.slug}`) });
    chips.push({ label: "Back to today", primary: !next, onPick: () => router.push("/home") });
    if (lesson.practice) chips.unshift({ label: `Practice: ${lesson.practice.title}`, icon: Target01Icon, onPick: () => router.push(practiceHref ?? lesson.practice!.href) });
    chips.push({ label: "Open the Playground", onPick: () => router.push("/practice/playground") });
    if (skippedSteps.length) chips.push({ label: "Go back to what I skipped", onPick: revisitSkipped });
    chips.push({ label: "Explain it differently", onPick: () => ask("Explain it another way") });
  }
  if (awaiting !== "none")
    replyChips.forEach((a) => chips.push({ label: a.label, onPick: () => (a.do ? doAction(a.do) : ask(a.prompt ?? a.label)) }));

  const context =
    awaiting === "predict" ? `your prediction in ${lesson.title}` : awaiting === "quiz" ? "your quiz answers" : `${lesson.title} · ${Math.min(progress, beats.length)} of ${beats.length} steps`;

  const labels = ["Calibrate", ...beats.map((b) => (b.k === "text" ? learnLabel(b.text) : b.k === "viz" ? "Try it" : b.k === "predict" ? "Predict" : b.k === "code" ? "Read the code" : b.k === "video" || b.k === "slot" ? "Watch (optional)" : "Quiz"))];
  const doneUpTo = items.length ? progress : 0;
  const pct = Math.round((Math.min(progress, beats.length) / beats.length) * 100);
  const lessonNotes = state.notes.filter((n) => n.concept === mainId).slice(0, 3);

  const railBody = (
    <>
      <section className="relative overflow-hidden rounded-2xl border border-line bg-panel pt-3 shadow-raised">
        <div className="flex items-center gap-2 px-4 pt-0.5">
          <h3 className="text-[13px] font-semibold text-fg">Sen&apos;s map of you</h3>
          <span className="inline-flex items-center gap-1.5 text-[11.5px] text-fg-subtle">
            <span aria-hidden className="relative grid size-2 place-items-center">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-50 motion-reduce:hidden" />
              <span className="relative size-1.5 rounded-full bg-success" />
            </span>
            live
          </span>
        </div>
        <BrainGraph
          mastery={state.mastery}
          active={mainId}
          pulseKey={pulse}
          labels="focus"
          initials={currentUser.initials}
          className="mt-1 w-full"
          title="Your knowledge map, updating live"
          scale={1.1}
          labelScale={1.6}
          compactControls
          zoomable
          extra={
            <ZoomBtn label="Expand map" onClick={() => setBig(true)}>
              <Icon icon={ArrowExpand01Icon} size={14} />
            </ZoomBtn>
          }
        />
        {toast && (
          <p key={toast.key} className="l2-float-up pointer-events-none absolute inset-x-0 bottom-3 mx-auto w-fit rounded-full bg-fg px-3 py-1 text-[12px] font-medium tabular-nums text-panel" aria-live="polite">
            {toast.text}
          </p>
        )}
      </section>
      <section className="rounded-2xl border border-line bg-panel p-4">
        <h3 className="text-[13px] font-semibold text-fg">This session</h3>
        <ol className="mt-2.5 flex flex-col gap-1.5">
          {labels.map((l, i) => {
            const done = i < doneUpTo + 1 && i <= progress;
            const now = i === progress + (progress === 0 ? 0 : 0) && i <= labels.length - 1;
            const seen = items.some((it) => it.k === "sen" && it.step === i);
            const missed = i > 0 && i < progress && !seen;
            const why = stepNotes[i];
            const open = openNote === i;
            return (
              <li key={i} className="text-[13px]">
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => goTo(i)} aria-label={`${seen ? "Go to" : "Open"} ${l}`} className="group/step -mx-1.5 flex min-w-0 flex-1 items-center gap-2.5 rounded-lg px-1.5 py-1 text-left transition-colors hover:bg-hover">
                    <span
                      className={cn(
                        "grid size-4 shrink-0 place-items-center rounded-full",
                        seen && i < progress ? "text-white" : missed ? "border border-dashed border-[#f59e0b] bg-[#f59e0b]/10" : now ? "border border-accent" : "border border-line-strong",
                      )}
                      style={seen && i < progress ? { background: "linear-gradient(135deg, #34d399 0%, #10b981 55%, #059669 100%)", boxShadow: "inset 0 0 0 1px rgb(255 255 255 / 0.25), 0 1px 2px rgb(5 150 105 / 0.35)" } : undefined}
                    >
                      {seen && i < progress && <Icon icon={Tick02Icon} size={10} strokeWidth={3.2} />}
                      {!(i < progress) && now && <span className="size-1.5 rounded-full bg-accent" />}
                    </span>
                    <span className={cn("min-w-0 flex-1 truncate", seen && i < progress ? "text-fg-subtle" : missed ? "text-fg-muted" : now ? "font-medium text-fg" : "text-fg-muted")}>{l}</span>
                    {missed && <span className="shrink-0 rounded-full bg-[#f59e0b]/12 px-2 py-0.5 text-[10.5px] font-semibold text-[#b45309]">Skipped</span>}
                    {!seen && !missed && <span className="hidden shrink-0 text-[11px] font-medium text-fg-subtle group-hover/step:inline">Open</span>}
                  </button>
                  {why && (
                    <span className="group/note relative">
                      <button
                        type="button"
                        onClick={() => setOpenNote(open ? null : i)}
                        aria-expanded={open}
                        aria-label={`What Sen made of you in ${l}`}
                        className={cn("l2-rise grid size-6 place-items-center rounded-full transition-colors", open ? "bg-accent-soft text-accent-fg" : "text-fg-subtle hover:bg-hover hover:text-fg group-hover/note:bg-hover group-hover/note:text-fg")}
                      >
                        <Icon icon={InformationCircleIcon} size={15} />
                      </button>
                      <span role="note" className={cn("absolute right-[-4px] top-full z-30 w-[min(300px,calc(100vw-40px))] pt-5 group-hover/note:block group-focus-within/note:block", open ? "block" : "hidden")}>
                        <span className="l2-rise relative block">
                          {/* thought trail back to the i button */}
                          <i aria-hidden className="absolute -top-3 right-[13px] size-2 rounded-full border border-line bg-elevated" />
                          <i aria-hidden className="absolute -top-[19px] right-[19px] size-1 rounded-full border border-line bg-elevated" />
                          <span
                            className="relative block overflow-hidden border border-line bg-elevated px-5 pb-4 pt-4 shadow-pop"
                            style={{ borderRadius: "34px 40px 34px 40px / 38px 32px 40px 34px" }}
                          >
                            <span aria-hidden className="pointer-events-none absolute -right-10 -top-12 size-32 rounded-full bg-[#6d7cff]/10 blur-2xl" />
                            <span aria-hidden className="pointer-events-none absolute -bottom-12 -left-8 size-28 rounded-full bg-[#38bdf8]/10 blur-2xl" />
                            <span className="relative mb-2.5 flex items-center gap-2.5">
                              <SenOrb size={28} />
                              <span className="text-[12.5px] font-semibold tracking-[-0.005em] text-fg">
                                Sen&apos;s note
                                <span className="font-normal text-fg-subtle"> · {l.toLowerCase()}</span>
                              </span>
                            </span>
                            <span className="relative block text-[13px] leading-[1.6] text-fg-muted">{why}</span>
                          </span>
                        </span>
                      </span>
                    </span>
                  )}
                  {void done}
                </div>
              </li>
            );
          })}
        </ol>
      </section>
      <section className="rounded-2xl border border-line bg-panel p-4">
        <h3 className="text-[13px] font-semibold text-fg">Your notes on {main.label}</h3>
        {lessonNotes.length ? (
          <ul className="mt-2 flex flex-col gap-2">
            {lessonNotes.map((n) => (
              <li key={n.id} className="rounded-lg bg-subtle px-3 py-2 text-[12.5px] leading-snug text-fg-muted">
                {n.text}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-1.5 text-[12.5px] leading-relaxed text-fg-subtle">Nothing yet. Say &ldquo;save that to my notes&rdquo; and I will.</p>
        )}
      </section>
    </>
  );

  return (
    <div className="mx-auto flex h-[calc(100dvh-136px)] w-full max-w-[1320px] gap-6 px-4 py-3 sm:px-6 lg:h-[calc(100dvh-72px)] lg:px-8">
      <section aria-label={`Session: ${lesson.title}`} className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 pb-3">
          <Link href="/learn/bootcamps" aria-label="Back to the course" className="grid size-9 shrink-0 place-items-center rounded-xl border border-line text-fg-muted transition-colors hover:bg-hover hover:text-fg">
            <Icon icon={ArrowLeft01Icon} size={17} />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-fg-subtle">
              Module {mod.n} · {mod.title}
            </p>
            <h1 className="truncate text-[17px] font-semibold tracking-[-0.02em] text-fg">{lesson.title}</h1>
          </div>
          <div className="hidden w-44 items-center gap-[2px] sm:flex" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Session progress">
            {Array.from({ length: 36 }, (_, n) => {
              const on = n < Math.round((pct / 100) * 36);
              return <span key={n} className={cn("h-4 flex-1 rounded-full transition-colors duration-300", !on && "bg-line-strong")} style={on ? { background: "linear-gradient(180deg, #34d399, #059669)", transitionDelay: `${n * 9}ms` } : { transitionDelay: `${n * 9}ms` }} />;
            })}
          </div>
          <button type="button" onClick={() => setRail(true)} aria-label="Open Sen's map" className="grid size-9 place-items-center rounded-xl border border-line text-fg-muted hover:bg-hover xl:hidden">
            <Icon icon={AiBrain01Icon} size={17} />
          </button>
        </header>

        <div ref={scroller} className="thin-scroll min-h-0 flex-1 overflow-y-auto">
          <div ref={thread} className="mx-auto flex max-w-[760px] flex-col gap-6 px-4 pb-6 pt-4">
            <MemoCtx.Provider value={memoApi}>
            {items.map((it) =>
              it.k === "you" ? (
                <YouBubble key={it.id}>{it.text}</YouBubble>
              ) : (
                <div key={it.id} id={it.step !== undefined ? `step-${it.step}` : undefined} className="scroll-mt-4 rounded-2xl">
                <SenBubble text={it.text} steps={it.steps} delay={it.delay ?? 700} mood={it.mood} onTick={stick} instant={restored.current.has(it.id)} onDone={restored.current.has(it.id) ? undefined : () => settle(it)}>
                  {it.widget && (
                    <WidgetView
                      w={it.widget}
                      memoId={it.id}
                      onCalibrate={calibrate}
                      onPredict={onPredict}
                      onQuiz={finishQuiz}
                      onPlay={play}
                      slug={slug}
                      title={lesson.title}
                      onLine={(n, line) => {
                        linesInStep.current += 1;
                        push({ k: "you", text: `Walk me through line ${n}` });
                        push({ k: "sen", text: explainLine(line, n), steps: ["Reading that line closely", "Putting it in plain words"], then: "restore" });
                        resume.current = "continue";
                      }}
                      moves={moves.current}
                      mastery={state.mastery}
                      mainId={mainId}
                      nextTitle={next?.title}
                    />
                  )}
                </SenBubble>
                </div>
              ),
            )}
            </MemoCtx.Provider>
          </div>
        </div>

        <div className="mx-auto w-full max-w-[760px] pt-2">
          <Composer
            onSubmit={ask}
            commands={commands}
            busy={busy}
            chips={chips}
            context={context}
            placeholder={awaiting === "predict" ? "Think out loud, or ask for a hint…" : "Ask a question, or type / for commands…"}
          />
        </div>
      </section>

      <aside aria-label="Sen's map and session plan" className="thin-scroll hidden w-[360px] shrink-0 flex-col gap-4 overflow-y-auto pb-3 xl:flex">
        {railBody}
      </aside>

      {rail && (
        <div className="fixed inset-0 z-[55] flex justify-end xl:hidden">
          <div aria-hidden="true" onClick={() => setRail(false)} className="absolute inset-0 animate-fade bg-scrim" />
          <div role="dialog" aria-modal="true" aria-label="Sen's map" className="thin-scroll relative flex w-[min(400px,92vw)] animate-slide-in flex-col gap-4 overflow-y-auto bg-canvas p-4">
            <button type="button" onClick={() => setRail(false)} aria-label="Close" className="ml-auto grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-hover">
              <Icon icon={Cancel01Icon} size={18} />
            </button>
            {railBody}
          </div>
        </div>
      )}

      {big && (
        <div className="fixed inset-0 z-[56] grid place-items-center p-3 sm:p-8">
          <div aria-hidden="true" onClick={() => setBig(false)} className="absolute inset-0 animate-fade bg-scrim" />
          <div role="dialog" aria-modal="true" aria-label="Sen's map of you, expanded" className="relative w-full max-w-[1200px] animate-pop rounded-3xl border border-line bg-panel p-4 shadow-pop sm:p-6">
            <div className="mb-2 flex items-center justify-between">
              <h2 className="text-[15px] font-semibold">Sen&apos;s map of you</h2>
              <button type="button" onClick={() => setBig(false)} aria-label="Close" className="grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-hover">
                <Icon icon={Cancel01Icon} size={18} />
              </button>
            </div>
            <BrainGraph mastery={state.mastery} active={mainId} pulseKey={pulse} labels="all" initials={currentUser.initials} zoomable className="mx-auto max-h-[72dvh] w-full" title="Your knowledge map, expanded" />
          </div>
        </div>
      )}

      {duel && <DuelModal onClose={() => setDuel(false)} onReview={(missed) => ask(missed.length ? `Review what I missed in the duel: ${missed[0]}` : "Quiz me on this")} />}

      {recall && (
        <RecallOverlay
          prompts={customPrompts ?? orderedPrompts}
          topic={customPrompts ? "your note" : lesson.title}
          onClose={() => (setRecall(false), setCustomPrompts(null))}
          onSaveNote={(t) => l2.addNote(t, mainId)}
          onFinish={(r) => {
            bump(mainId, r.delta, `Recall ${Math.round(r.score * 100)}% on ${lesson.title}.`);
          }}
        />
      )}

      {notesOpen && (
        <NotesPanel
          notes={state.notes}
          concept={mainId}
          topic={main.label}
          suggestions={suggestions}
          onClose={() => setNotesOpen(false)}
          onQuiz={(n) => {
            const clean = n.text.replace(/\*\*/g, "");
            setCustomPrompts([{ kind: "explain", q: `You saved a note on ${n.concept ? CONCEPT_BY_ID[n.concept]?.label ?? "this" : "this"}. Without looking, what was it about?`, model: clean, keys: keyTerms(clean, 6), hint: "Think about the one idea you wanted to remember." }]);
            setNotesOpen(false);
            setRecall(true);
          }}
          onAsk={(n) => {
            setNotesOpen(false);
            ask(`Explain this note of mine more simply: ${n.text.replace(/\*\*/g, "").slice(0, 200)}`);
          }}
        />
      )}

      {sel && (
        <button
          type="button"
          data-ask-selection
          onMouseDown={(e) => e.preventDefault()}
          onTouchStart={(e) => e.stopPropagation()}
          onClick={() => {
            const t = sel.text;
            setSel(null);
            window.getSelection()?.removeAllRanges();
            askAbout(t);
          }}
          style={{ left: Math.max(12, sel.x - 70), top: Math.max(12, sel.y - 46) }}
          className="fixed z-50 inline-flex h-9 animate-pop items-center gap-1.5 rounded-full bg-fg pl-2.5 pr-3.5 text-[13px] font-medium text-panel shadow-pop"
        >
          <SenOrb size={18} />
          Ask Sen about this
        </button>
      )}
    </div>
  );
}

/* ---------- widgets ---------- */

function WidgetView({
  w,
  memoId,
  onCalibrate,
  onPredict,
  onQuiz,
  onLine,
  onPlay,
  slug,
  title,
  moves,
  mastery,
  mainId,
  nextTitle,
}: {
  w: Widget;
  memoId: number;
  onCalibrate: (id: "new" | "some" | "know", label: string) => void;
  onPredict: (firstTry: boolean | null) => void;
  onQuiz: (score: number) => void;
  onLine: (n: number, line: string) => void;
  onPlay: (code: string, lang: string) => void;
  slug: string;
  title: string;
  moves: Record<string, { from: number; to: number }>;
  mastery: Record<string, number>;
  mainId: string;
  nextTitle?: string;
}) {
  switch (w.t) {
    case "calibrate":
      return <CalibrateCard id={memoId} onPick={onCalibrate} />;
    case "viz":
      return w.kind === "bigo" ? <BigOViz /> : w.kind === "array" ? <ArrayViz /> : w.kind === "twoptr" ? <TwoPointerViz /> : <WindowViz />;
    case "predict":
      return <PredictCard id={memoId} block={w.block} onResolve={onPredict} />;
    case "code":
      return <CodeCard id={memoId} code={w.code} lang={w.lang} caption={w.caption} onLine={onLine} onPlay={onPlay} />;
    case "video":
      return <VideoBlock block={w.block} />;
    case "videoslot":
      return <VideoSlot slug={slug} title={title} />;
    case "quiz":
      return (
        <div className="rounded-2xl border border-line bg-panel p-4 shadow-raised sm:p-5">
          <PersistedQuiz id={memoId} questions={w.questions} onFinish={onQuiz} />
        </div>
      );
    case "wrap":
      return <WrapCard moves={moves} mastery={mastery} mainId={mainId} nextTitle={nextTitle} />;
  }
}

const CALIBRATE_META: Record<"new" | "some" | "know", { hint: string; level: number; bar: string }> = {
  new: { hint: "Start from the basics", level: 1, bar: "linear-gradient(180deg, #ffb35c, #ff7a45)" },
  some: { hint: "Skip the intro, fill the gaps", level: 2, bar: "linear-gradient(180deg, #ffd34d, #3fb8ff)" },
  know: { hint: "Go straight to the tricky parts", level: 3, bar: "linear-gradient(180deg, #4fd6a0, #12a37a)" },
};

function PersistedQuiz({ id, questions, onFinish }: { id: number; questions: import("@/lib/learn/dsa").Question[]; onFinish: (score: number) => void }) {
  const memo = useContext(MemoCtx);
  const [initial] = useState(() => memo?.get(id, "quiz") as QuizProgress | undefined);
  return <Quiz questions={questions} onFinish={onFinish} initial={initial} onProgress={(p) => memo?.set(id, "quiz", p)} />;
}

function CalibrateCard({ id, onPick }: { id: number; onPick: (id: "new" | "some" | "know", label: string) => void }) {
  const [picked, setPicked] = usePersisted<string | null>(id, "picked", null);
  return (
    <div>
      <p className="mb-2 text-[12px] font-medium text-fg-subtle">Pick the one that feels closest. There&apos;s no wrong answer.</p>
      <div role="radiogroup" aria-label="Where are you with this?" className="grid auto-rows-fr gap-2 sm:grid-cols-3">
        {CALIBRATION.default.options.map((o) => {
          const meta = CALIBRATE_META[o.id];
          const on = picked === o.id;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              disabled={!!picked}
              onClick={() => {
                setPicked(o.id);
                onPick(o.id, o.label);
              }}
              className={cn(
                "group flex h-full cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3.5 text-left transition-all active:scale-[0.99]",
                on ? "border-accent bg-accent-soft shadow-[0_0_0_1px_var(--accent)]" : "border-line bg-panel hover:-translate-y-px hover:border-line-strong hover:bg-hover hover:shadow-raised disabled:opacity-50 disabled:hover:translate-y-0",
              )}
            >
              <span aria-hidden className="mt-1 flex h-4 shrink-0 items-end gap-[3px]">
                {[1, 2, 3].map((n) => (
                  <span key={n} className={cn("w-[4px] rounded-full transition-colors", n === 1 ? "h-[6px]" : n === 2 ? "h-[10px]" : "h-[14px]", n > meta.level && "bg-line-strong/60")} style={n <= meta.level ? { background: meta.bar } : undefined} />
                ))}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[14px] font-medium leading-snug text-fg">{o.label}</span>
                <span className="mt-0.5 block text-[12px] leading-snug text-fg-subtle">{meta.hint}</span>
              </span>
              <span aria-hidden className={cn("mt-0.5 grid size-[18px] shrink-0 place-items-center rounded-full border transition-colors", on ? "border-[var(--accent-solid,#0a72c4)] bg-[var(--accent-solid,#0a72c4)] text-white" : "border-line-strong group-hover:border-accent")}>
                {on && <Icon icon={Tick02Icon} size={11} strokeWidth={3} />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PredictCard({ id, block, onResolve }: { id: number; block: Extract<Block, { t: "predict" }>; onResolve: (firstTry: boolean | null) => void }) {
  const [picked, setPicked] = usePersisted<number | null>(id, "picked", null);
  const [tries, setTries] = usePersisted(id, "tries", 0);
  const [state, setState] = usePersisted<"open" | "right" | "revealed">(id, "state", "open");
  const choose = (i: number) => {
    if (state !== "open") return;
    setPicked(i);
    const t = tries + 1;
    setTries(t);
    if (i === block.answer) {
      setState("right");
      onResolve(t === 1 ? true : false);
    } else if (t >= 2) {
      setState("revealed");
      onResolve(null);
    }
  };
  const wrong = state === "open" && tries === 1 && picked !== null;
  return (
    <section aria-label="Prediction" className="rounded-2xl border border-line bg-panel p-4 shadow-raised sm:p-5">
      <p className="flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-accent-fg">
        <Icon icon={SparklesIcon} size={14} /> Predict first
      </p>
      <p className="mt-2 text-[15.5px] font-medium leading-snug text-fg">{block.q}</p>
      <div role="radiogroup" aria-label={block.q} className="mt-3 grid gap-2 sm:grid-cols-2">
        {block.options.map((o, i) => {
          const isAnswer = i === block.answer;
          const show = state !== "open" && isAnswer;
          return (
            <button
              key={o}
              type="button"
              role="radio"
              aria-checked={picked === i}
              disabled={state !== "open"}
              onClick={() => choose(i)}
              className={cn(
                "flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-[14px] transition-colors",
                show ? "border-success bg-success/10 text-fg" : wrong && picked === i ? "border-danger/50 bg-danger/[0.06] text-fg" : "border-line text-fg-muted hover:border-line-strong hover:text-fg disabled:opacity-60 disabled:hover:border-line",
              )}
            >
              <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border text-[10.5px] font-semibold", show ? "border-success bg-success text-white" : "border-line-strong text-fg-subtle")}>
                {show ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : "ABCD"[i]}
              </span>
              {o}
            </button>
          );
        })}
      </div>
      {wrong && <p className="mt-3 animate-fade text-[13.5px] leading-relaxed text-fg-muted">{HINTS[0]} One more try.</p>}
      {state !== "open" && <p className="mt-3 animate-fade rounded-xl bg-subtle px-3.5 py-2.5 text-[13.5px] leading-relaxed text-fg-muted">{state === "right" ? <b className="text-fg">Right. </b> : <b className="text-fg">Here&apos;s the answer. </b>}{block.why}</p>}
    </section>
  );
}

function CodeCard({ id, code, lang, caption, onLine, onPlay }: { id: number; code: string; lang: string; caption?: string; onLine: (n: number, line: string) => void; onPlay: (code: string, lang: string) => void }) {
  const [on, setOn] = useState<number | null>(null);
  const [editing, setEditing] = usePersisted(id, "editing", false);
  const langId = normalizeLang(lang);
  // "Try it yourself" starts from a blank page in every language: the lesson's code goes away so you write it from scratch. Each language keeps its own draft.
  const [pick, setPick] = usePersisted<LangId>(id, "pick", langId);
  const [drafts, setDrafts] = usePersisted<Record<LangId, string>>(id, "drafts", Object.fromEntries(LANGS.map((l) => [l.id, ""])) as Record<LangId, string>);
  const draft = drafts[pick];
  const setDraft = (v: string) => setDrafts((d) => ({ ...d, [pick]: v }));
  const [running, setRunning] = useState(false);
  const [out, setOut] = useState<{ tone: "ok" | "bad" | "info"; text: string; meta?: string } | null>(null);
  const run = async () => {
    if (running) return;
    setRunning(true);
    setOut(null);
    try {
      if (!(await runnerEnabled())) {
        setOut({ tone: "info", text: "Running real code isn't connected on this server yet. You can still edit it here, or open it in the Playground." });
        return;
      }
      const r = await runRemote(pick, draft, "");
      if (r.kind === "ok") setOut({ tone: "ok", text: r.stdout.trimEnd() || "(it ran, and printed nothing)", meta: `${r.ms} ms` });
      else setOut({ tone: "bad", text: r.stderr || r.status, meta: r.kind === "compile" ? "Didn't compile" : r.status });
    } catch (e) {
      setOut({ tone: "bad", text: e instanceof Error ? e.message : "The code runner didn't answer.", meta: "Couldn't run" });
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
    {caption && <p className="text-[14px] leading-relaxed text-fg-muted">{caption}</p>}
    <figure className="overflow-hidden rounded-2xl border border-line bg-subtle/60">
      <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-2">
        {editing ? <LangMenu value={pick} onChange={(l) => (setPick(l), setOut(null))} /> : <span className="font-mono text-[11.5px] uppercase tracking-wider text-fg-subtle">{lang}</span>}
        <span className="flex items-center gap-2 text-[12px] text-fg-subtle">
          {!editing && (
            <span className="mr-1 hidden items-center gap-1.5 sm:flex">
              <SenOrb size={12} /> Tap a line to ask Sen
            </span>
          )}
          <button type="button" onClick={() => setEditing((v) => !v)} aria-pressed={editing} className={cn("inline-flex h-7 items-center gap-1.5 rounded-lg px-2.5 text-[12px] font-semibold ring-1 transition-colors", editing ? "bg-fg text-panel ring-fg" : "bg-panel text-fg ring-line hover:bg-hover")}>
            {editing ? "Back to the code" : "Try it yourself"}
          </button>
        </span>
      </div>

      {editing ? (
        <div className="bg-panel">
          <div className="h-[min(320px,50dvh)] border-b border-line">
            <CodeEditor value={draft} lang={pick} label={`${LANG_BY_ID[pick].label} code`} placeholder={`Write your ${LANG_BY_ID[pick].label} here, from scratch. ⌘ Enter runs it.`} onChange={setDraft} onRun={run} onCursor={() => {}} />
          </div>
          <div className="flex flex-wrap items-center gap-2 px-3 py-2.5">
            <button type="button" onClick={run} disabled={running || !draft.trim()} className="inline-flex h-9 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold transition-[filter,transform] active:scale-[0.98] disabled:cursor-wait disabled:opacity-70 btn-primary">
              <Icon icon={PlayIcon} size={14} /> {running ? "Running…" : "Run"}
            </button>
            <button type="button" onClick={() => (setDraft(""), setOut(null))} disabled={!draft} className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-fg-muted hover:bg-hover hover:text-fg disabled:opacity-40">
              Clear
            </button>
            {pick === langId && draft !== code && (
              <button type="button" onClick={() => (setDraft(code), setOut(null))} className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[13px] font-medium text-fg-subtle hover:bg-hover hover:text-fg">
                Start from the lesson&apos;s code
              </button>
            )}
            <button type="button" onClick={() => onPlay(draft, pick)} className="ml-auto inline-flex h-9 items-center gap-1.5 rounded-xl border border-line bg-panel px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg active:scale-[0.98]">
              Open in Playground <Icon icon={ArrowUpRight01Icon} size={15} />
            </button>
          </div>
          {out && (
            <div role="status" aria-live="polite" className={cn("border-t border-line px-4 py-3", out.tone === "bad" ? "bg-danger/[0.06]" : out.tone === "ok" ? "bg-success/[0.07]" : "bg-subtle")}>
              {out.meta && <p className={cn("mb-1.5 text-[11.5px] font-semibold uppercase tracking-[0.07em]", out.tone === "bad" ? "text-danger" : out.tone === "ok" ? "text-success" : "text-fg-subtle")}>{out.meta}</p>}
              <pre className="thin-scroll max-h-[200px] overflow-auto whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-fg">{out.text}</pre>
            </div>
          )}
        </div>
      ) : (
        <pre className="thin-scroll overflow-x-auto py-2 font-mono text-[13px] leading-[1.7] text-fg">
          {code.split("\n").map((l, i) => (
            <button
              key={i}
              type="button"
              onClick={() => {
                setOn(i);
                onLine(i + 1, l);
              }}
              aria-label={`Ask Sen about line ${i + 1}`}
              className={cn("flex w-full items-baseline gap-3 px-4 text-left transition-colors hover:bg-accent-soft/60", on === i && "bg-accent-soft")}
            >
              <span className="w-4 shrink-0 select-none text-right text-[11px] text-fg-subtle">{i + 1}</span>
              <span className="min-h-[1.7em] select-text whitespace-pre">{l}</span>
            </button>
          ))}
        </pre>
      )}
    </figure>
    </div>
  );
}

function WrapCard({ moves, mastery, mainId, nextTitle }: { moves: Record<string, { from: number; to: number }>; mastery: Record<string, number>; mainId: string; nextTitle?: string }) {
  const rows = Object.entries(moves).filter(([, m]) => m.to - m.from > 0.005);
  const unlocked = CONCEPTS.filter((c) => c.needs.includes(mainId) && (mastery[c.id] ?? 0) < 0.05).slice(0, 3);
  const gained = rows.reduce((n, [, m]) => n + Math.round((m.to - m.from) * 100), 0);
  return (
    <section aria-label="What changed" className="overflow-hidden rounded-2xl border border-line bg-panel shadow-raised">
      <header className="flex items-center gap-2.5 px-4 pt-3.5">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-success/12 text-success">
          <Icon icon={ArrowUpRight01Icon} size={15} />
        </span>
        <h3 className="min-w-0 flex-1 text-[14px] font-semibold tracking-[-0.01em] text-fg">
          Your map moved <span className="font-normal text-fg-subtle">· {rows.length} {rows.length === 1 ? "topic" : "topics"}</span>
        </h3>
        {gained > 0 && <span className="rounded-full bg-success/12 px-2.5 py-0.5 text-[12px] font-semibold tabular-nums text-success">+{gained}%</span>}
      </header>

      <ul className="flex flex-col gap-2.5 px-4 pb-3.5 pt-3">
        {rows.map(([id, m]) => {
          const from = Math.round(m.from * 100);
          const to = Math.round(m.to * 100);
          return (
            <li key={id}>
              <div className="flex items-center justify-between gap-3 text-[13px]">
                <span className="font-medium text-fg">{CONCEPT_BY_ID[id].label}</span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <span className="text-fg-subtle">{from}%</span>
                  <span aria-hidden className="text-fg-subtle">→</span>
                  <b className="font-semibold text-fg">{to}%</b>
                  <span className="rounded bg-success/12 px-1 py-px text-[11px] font-semibold text-success">+{to - from}</span>
                </span>
              </div>
              <div className="mt-1.5 flex h-1.5 overflow-hidden rounded-full bg-hover" role="img" aria-label={`${CONCEPT_BY_ID[id].label} from ${from} to ${to} percent`}>
                <span className="h-full bg-fg/20 transition-[width] duration-700" style={{ width: `${from}%` }} />
                <span className="h-full bg-gradient-to-r from-[#34d399] to-[#059669] transition-[width] duration-700" style={{ width: `${Math.max(0, to - from)}%` }} />
              </div>
            </li>
          );
        })}
      </ul>

      {(unlocked.length > 0 || nextTitle) && (
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-line bg-subtle/50 px-4 py-2.5 text-[12.5px] text-fg-subtle">
          {unlocked.length > 0 && (
            <>
              <span>Within reach:</span>
              {unlocked.map((c) => (
                <span key={c.id} className="inline-flex items-center gap-1 rounded-full border border-line bg-panel px-2.5 py-0.5 text-[12px] font-medium text-fg">
                  <span className="size-1.5 rounded-full bg-accent" /> {c.label}
                </span>
              ))}
            </>
          )}
          {nextTitle && (
            <span className="ml-auto inline-flex items-center gap-1 text-fg-muted">
              Next <Icon icon={ArrowRight01Icon} size={12} /> <b className="font-medium text-fg">{nextTitle}</b>
            </span>
          )}
        </div>
      )}
    </section>
  );
}

export type { ReactNode };
