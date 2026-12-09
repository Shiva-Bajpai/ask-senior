"use client";

import {
  ArrowDown01Icon,
  ArrowUp02Icon,
  Attachment01Icon,
  BookOpen01Icon,
  Calendar03Icon,
  Cancel01Icon,
  Idea01Icon,
  Mic01Icon,
  QuizIcon,
  Target02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { dispatchLessonAction, lessonReply, useSenContext, type SenAction } from "@/lib/learn/sen-bridge";
import { cn } from "@/lib/cn";
import { resolveRoute } from "@/lib/nav";
import { usePopover } from "@/lib/use-popover";
import { currentUser } from "@/lib/user";
import { BeamLayer } from "../beam";
import { useDictation } from "../learn2/use-dictation";
import { SenLive } from "../sen-live";
import { ASSISTANT_NAME, Icon, SenMark, iconButton, menuItem, popoverPanel } from "../ui";

type Message = { id: number; role: "user" | "assistant"; text: string; actions?: SenAction[] };

// How Sen should answer. "hints" is the default and adds nothing to the question.
const MODES = [
  { id: "hints", label: "Hints first", hint: "A nudge, not the answer", icon: Idea01Icon, dot: "bg-accent", tint: "text-accent-fg", prefix: "" },
  { id: "explain", label: "Explain fully", hint: "Walk me through it step by step", icon: BookOpen01Icon, dot: "bg-[#8b5cf6]", tint: "text-[#8b5cf6]", prefix: "Explain it another way, step by step: " },
  { id: "quiz", label: "Quiz me", hint: "Test what I know with questions", icon: QuizIcon, dot: "bg-[#f97316]", tint: "text-[#f97316]", prefix: "Quiz me on this: " },
] as const;
type ModeId = (typeof MODES)[number]["id"];

const THINKING_STEPS = ["Reading this page", "Checking your progress", "Drafting a hint"];

export function replyFor(question: string, pageTitle: string) {
  const q = question.toLowerCase();
  if (q.includes("quiz")) {
    return `Quick check, three questions:

1. In a sorted array, the sum at both ends is too small. Which pointer moves, and why?
2. What is the time complexity of two pointers on n items?
3. Name one case where two pointers does NOT work.

Answer any one and I'll tell you what you got right.`;
  }
  if (q.includes("harder") || q.includes("challenge")) {
    return `Here's a step up, four Hard problems that build on today:

• Trapping Rain Water
• 4Sum
• Minimum Window Substring
• Longest Valid Parentheses

About 40 minutes in total. Want me to start with the first one?`;
  }
  if (q.includes("warm-up") || q.includes("easy")) {
    return `Easy does it. Here's a 10-minute warm-up:

1. Five minutes: three flashcards from your last chapter
2. Five minutes: one easy problem, Valid Palindrome

No catching up needed. Everything else stays paused where you left it.`;
  }
  if (q.includes("learn first")) {
    return `Start with Arrays. Almost every later topic builds on them, and the first lesson is only 12 minutes.

I'll check your level with a 6-question skill check first if you'd like, but you can skip it.`;
  }
  if (q.includes("change my plan") || q.includes("adjust")) {
    return `Yes, your plan is flexible. I can:

• Change your daily time (15, 30, 60 or 120 minutes)
• Move your target date
• Swap the focus, for example placements or contests

Tell me which one and I'll update it.`;
  }
  if (q.includes("remind me what")) {
    return `Last time you were on Arrays & Hashing, Chapter 4: Two pointers on sorted arrays. You'd finished 2 of 5 checkpoints.

The one idea to remember: when the sum is too big, move the right pointer left.`;
  }
  if (q.includes("how does")) {
    return `I'm your mentor on the page you're on. I can see your chapter and your code, and I give hints before answers.

I also remember your weak spots across chapters, so I can build your daily plan around them.`;
  }
  if (q.startsWith("explain")) {
    return `${pageTitle} in plain words:

• It answers one question: what should you do next? Right now that's Ch. 4, Two pointers on sorted arrays.
• Your streak is at 12 days. One checkpoint today keeps it alive.
• The daily question is a 10-minute warm-up tied to what you're learning.

Want me to open Chapter 4 for you?`;
  }
  if (q.includes("hint")) {
    return `Here's a nudge, not the answer.

In a sorted array, if the sum at both ends is too big, which pointer should move, and why can you safely skip every pair it passes?

Try it on [1, 3, 4, 6, 9] with target 10. Tell me what you get and I'll check your reasoning.`;
  }
  if (q.includes("plan")) {
    return `Here's your week at 45 minutes a day:

Mon  Finish Ch. 4, two pointers
Tue  5 two-pointer problems, easy to medium
Wed  Ch. 5, sliding window
Thu  Weekly Contest 42 (rated)
Fri  Review contest mistakes with me
Sat  Hashing revision quiz
Sun  Rest, or just the daily question

Should I pin this plan to Home?`;
  }
  return `Good question. Before I answer, what have you tried so far?

Share your approach or your code and I'll point out the one thing worth looking at first. If you're completely stuck, say "hint" and I'll give you a small push.`;
}

export function SeniorPanel({ onClose, request }: { onClose: () => void; request?: { id: number; text: string } | null }) {
  const route = resolveRoute(usePathname());
  const lesson = useSenContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [status, setStatus] = useState<"idle" | "thinking" | "streaming">("idle");
  const [streamingId, setStreamingId] = useState<number | null>(null);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<ModeId>("hints");
  const modePop = usePopover();
  const activeMode = MODES.find((m) => m.id === mode) ?? MODES[0];
  const dictation = useDictation((chunk) => setDraft((d) => (d && !d.endsWith(" ") ? `${d} ${chunk}` : `${d}${chunk}`)));
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileErr, setFileErr] = useState<string | null>(null);
  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 20_000) return setFileErr(`${f.name} is too big. Keep it under 20 KB, or paste the part you're stuck on.`);
    try {
      const body = await f.text();
      if (/\u0000/.test(body)) return setFileErr("That doesn't look like a text file.");
      const lang = f.name.split(".").pop() ?? "";
      setFileErr(null);
      setDraft((d) => `${d ? `${d}\n\n` : ""}${f.name}:\n\`\`\`${lang}\n${body.replace(/\n+$/, "")}\n\`\`\``);
      inputRef.current?.focus();
    } catch {
      setFileErr("Couldn't read that file.");
    }
  };
  const timers = useRef<number[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const firstName = currentUser.name.split(" ")[0];
  const where = lesson ? `${lesson.title} · ${lesson.moduleTitle}` : route.crumbs.map((c) => c.label).join(" / ") || "this page";

  useEffect(() => {
    const returnTo = document.activeElement as HTMLElement | null;
    inputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      returnTo?.focus();
    };
  }, [onClose]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, status]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => clearTimeout(t));
  }, []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t || status !== "idle") return;
    const userId = messages.length;
    const replyId = userId + 1;
    setMessages((m) => [...m, { id: userId, role: "user", text: t }]);
    setDraft("");
    setStatus("thinking");
    setStep(0);
    dictation.stop();
    const basis = `${activeMode.prefix}${t}`;
    const lr = lesson ? lessonReply(basis, lesson) : null;
    const reply = lr ? lr.text : replyFor(basis, route.title);
    THINKING_STEPS.slice(1).forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setStep(i + 1), 900 * (i + 1)));
    });

    timers.current.push(
      window.setTimeout(() => {
        setMessages((m) => [...m, { id: replyId, role: "assistant", text: "" }]);
        setStreamingId(replyId);
        setStatus("streaming");
        if (lr?.auto) dispatchLessonAction(lr.auto);
        let shown = 0;
        const tick = () => {
          shown = Math.min(reply.length, shown + 3);
          const partial = reply.slice(0, shown);
          setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, text: partial } : x)));
          if (shown < reply.length) {
            timers.current.push(window.setTimeout(tick, 18));
          } else {
            if (lr?.actions.length) setMessages((m) => m.map((x) => (x.id === replyId ? { ...x, actions: lr.actions } : x)));
            setStreamingId(null);
            setStatus("idle");
          }
        };
        tick();
      }, 900 * THINKING_STEPS.length),
    );
  };

  const lastRequest = useRef<number | null>(null);
  useEffect(() => {
    if (request && lastRequest.current !== request.id) {
      lastRequest.current = request.id;
      send(request.text);
    }
    // send reads the latest state each render; only a new request should trigger it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    send(draft);
  };

  const suggestions = lesson
    ? [
        { icon: Idea01Icon, text: "Explain it another way" },
        { icon: Calendar03Icon, text: "Summarise this lesson into notes" },
        { icon: Target02Icon, text: "Quiz me on this" },
      ]
    : [
        { icon: Idea01Icon, text: `Explain ${route.title.toLowerCase()} simply` },
        { icon: Target02Icon, text: "Give me a hint, not the answer" },
        { icon: Calendar03Icon, text: "Plan my next 7 days" },
      ];

  const runAction = (a: SenAction) => {
    if (a.prompt) return send(a.prompt);
    if (a.do) {
      dispatchLessonAction(a.do);
      if (window.innerWidth < 1024) onClose();
    }
  };

  return (
    <>
      <div aria-hidden="true" onClick={onClose} className="fixed inset-0 z-40 animate-fade bg-scrim lg:hidden" />
      <aside
        role="dialog"
        aria-label={`Ask ${ASSISTANT_NAME}`}
        className="fixed inset-y-0 right-0 z-50 flex w-full animate-slide-in flex-col overflow-hidden border-l border-line bg-elevated shadow-pop sm:w-[420px] lg:inset-y-2 lg:right-2 lg:rounded-2xl lg:border"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-48 bg-[radial-gradient(80%_100%_at_50%_0%,rgb(0_163_255/0.10),transparent_70%)]"
        />

        <header className="relative flex h-14 shrink-0 items-center gap-2.5 px-4">
          <SenLive size={32} mood="focus" state={status !== "idle" ? "thinking" : "idle"} />
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold leading-tight text-fg">
              {ASSISTANT_NAME} <span className="font-normal text-fg-subtle">-</span> Your AI Senior
            </p>
            <p className="truncate text-[12px] leading-tight text-fg-subtle">Looking at {where}</p>
          </div>
          <button type="button" onClick={onClose} aria-label={`Close ${ASSISTANT_NAME}`} className={iconButton}>
            <Icon icon={Cancel01Icon} size={18} />
          </button>
        </header>

        <div className="thin-scroll relative flex min-h-0 flex-1 flex-col overflow-y-auto px-4">
          {messages.length === 0 ? (
            <div className="mt-auto pb-4">
              <SenLive size={72} mood="wave" />
              <h2 className="mt-4 text-[20px] font-semibold tracking-[-0.025em] text-fg">
                Hi {firstName}, I&apos;m {ASSISTANT_NAME}.
              </h2>
              <p className="mt-1 max-w-[34ch] text-[13.5px] leading-relaxed text-fg-muted">
                Your mentor on Ask Senior. I can see what you&apos;re working on and I&apos;ll nudge you with hints before answers.
              </p>
              <ul className="mt-5 flex flex-col gap-1.5">
                {suggestions.map((s) => (
                  <li key={s.text}>
                    <button
                      type="button"
                      onClick={() => send(s.text)}
                      className="group flex w-full items-center gap-2.5 rounded-xl border border-line bg-panel px-3 py-2.5 text-left text-[13.5px] text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                    >
                      <Icon icon={s.icon} size={16} className="text-fg-subtle transition-colors group-hover:text-accent" />
                      {s.text}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <ul className="flex flex-col gap-5 py-4" aria-live="polite">
              {messages.map((m) =>
                m.role === "user" ? (
                  <li key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-active px-3.5 py-2 text-[13.5px] text-fg">
                    {m.text}
                  </li>
                ) : (
                  <li key={m.id} className="flex gap-2.5">
                    <SenMark size={24} />
                    <div className="min-w-0">
                      <p className="whitespace-pre-line pt-0.5 text-[13.5px] leading-relaxed text-fg">
                        {m.text}
                        {m.id === streamingId && <span aria-hidden="true" className="sen-caret" />}
                      </p>
                      {m.actions && (
                        <div className="mt-3 flex animate-fade flex-wrap gap-1.5">
                          {m.actions.map((a) => (
                            <button
                              key={a.label}
                              type="button"
                              disabled={status !== "idle"}
                              onClick={() => runAction(a)}
                              className="rounded-full border border-line bg-panel px-3 py-1.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-accent hover:text-accent-fg disabled:opacity-50"
                            >
                              {a.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </li>
                ),
              )}
              {status === "thinking" && (
                <li className="flex items-center gap-2.5">
                  <SenMark size={24} thinking />
                  <span key={step} className="sen-shimmer animate-fade text-[13.5px] font-medium">
                    {THINKING_STEPS[step]}…
                  </span>
                </li>
              )}
            </ul>
          )}
          <div ref={endRef} />
        </div>

        <form onSubmit={onSubmit} className="relative shrink-0 px-3 pb-3 pt-1">
          <div className="group relative isolate rounded-2xl bg-line p-px transition-colors focus-within:bg-line-strong">
            <span aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
              <BeamLayer className="opacity-0 transition-opacity duration-300 group-focus-within:opacity-100" />
            </span>
            <div className="relative rounded-[15px] bg-panel">
              <label htmlFor="sen-input" className="sr-only">
                Message {ASSISTANT_NAME}
              </label>
              <textarea
                id="sen-input"
                ref={inputRef}
                rows={2}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send(draft);
                  }
                }}
                placeholder={dictation.listening ? "Listening… just talk." : `Ask ${ASSISTANT_NAME} anything…`}
                className="block max-h-40 w-full resize-none bg-transparent px-3.5 pt-3 text-[14px] leading-relaxed text-fg placeholder:text-fg-subtle focus-visible:outline-none"
              />
              <div className="flex items-center justify-between gap-2 px-2.5 pb-2.5 pt-1">
                <div className="flex min-w-0 items-center gap-1.5">
                  <input ref={fileRef} type="file" hidden accept=".txt,.md,.py,.js,.jsx,.ts,.tsx,.java,.c,.cpp,.h,.go,.rs,.json,.csv,text/*" onChange={onFile} />
                  <button type="button" onClick={() => fileRef.current?.click()} aria-label="Attach a file or code" title="Attach code or notes (text files)" className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
                    <Icon icon={Attachment01Icon} size={17} />
                  </button>
                  <div {...modePop.rootProps} className="relative min-w-0">
                    <button
                      type="button"
                      aria-haspopup="menu"
                      {...modePop.triggerProps}
                      className="inline-flex h-8 items-center gap-1.5 rounded-full bg-subtle pl-2.5 pr-2 text-[12px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg aria-expanded:bg-hover aria-expanded:text-fg"
                    >
                      <span className={cn("size-1.5 rounded-full", activeMode.dot)} />
                      <span className="truncate">{activeMode.label}</span>
                      <Icon icon={ArrowDown01Icon} size={12} className="text-fg-subtle" />
                    </button>
                    {modePop.open && (
                      <div {...modePop.panelProps} role="menu" aria-label="How Sen answers" className={cn(popoverPanel, "bottom-full left-0 mb-2 w-[240px] origin-bottom-left")}>
                        {MODES.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            role="menuitemradio"
                            aria-checked={m.id === mode}
                            onClick={() => {
                              setMode(m.id);
                              modePop.close();
                              inputRef.current?.focus();
                            }}
                            className={cn(menuItem, "h-auto items-start gap-2.5 py-2")}
                          >
                            <Icon icon={m.icon} size={16} className={cn("mt-0.5 shrink-0", m.tint)} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-[13.5px] font-medium text-fg">{m.label}</span>
                              <span className="block text-[12px] text-fg-subtle">{m.hint}</span>
                            </span>
                            {m.id === mode && <Icon icon={Tick02Icon} size={14} strokeWidth={3} className="mt-1 shrink-0 text-accent-fg" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {dictation.supported && (
                    <button
                      type="button"
                      onClick={dictation.toggle}
                      aria-pressed={dictation.listening}
                      aria-label={dictation.listening ? "Stop listening" : "Speak your message"}
                      title={dictation.listening ? "Stop" : "Speak instead of typing"}
                      className={cn(
                        "relative grid size-8 place-items-center rounded-full transition-colors active:scale-95",
                        dictation.listening ? "bg-danger/10 text-danger" : "text-fg-subtle hover:bg-hover hover:text-fg",
                      )}
                    >
                      {dictation.listening && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-danger/20 motion-reduce:hidden" />}
                      <Icon icon={Mic01Icon} size={17} className="relative" />
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!draft.trim() || status !== "idle"}
                    aria-label="Send"
                    className="grid size-8 place-items-center rounded-full bg-fg text-panel transition-[opacity,transform] hover:opacity-85 active:scale-95 disabled:opacity-25"
                  >
                    <Icon icon={ArrowUp02Icon} size={16} strokeWidth={2.2} />
                  </button>
                </div>
              </div>
            </div>
          </div>
          {dictation.listening && dictation.interim && <p className="mt-2 px-1 text-[12.5px] italic text-fg-subtle">{dictation.interim}</p>}
          {(dictation.error || fileErr) && <p className="mt-2 px-1 text-[12.5px] text-fg-muted" role="status">{dictation.error ?? fileErr}</p>}
          <p className="mt-2 text-center text-[11px] text-fg-subtle">
            {ASSISTANT_NAME} can make mistakes. Check important answers.
          </p>
        </form>
      </aside>
    </>
  );
}
