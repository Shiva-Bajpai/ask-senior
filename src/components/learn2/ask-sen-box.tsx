"use client";

import { ArrowUp02Icon, Attachment01Icon, BookOpen01Icon, Brain02Icon, Calendar03Icon, Cancel01Icon, Idea01Icon, Mic01Icon, NoteAddIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { replyFor } from "../shell/senior-panel";
import { Icon } from "../ui";
import { SenOrb } from "./sen-orb";
import { useDictation } from "./use-dictation";

const COMMANDS = [
  { id: "explain", icon: BookOpen01Icon, label: "Explain this simply", hint: "Plain words, no jargon", prompt: "Explain this simply" },
  { id: "hint", icon: Idea01Icon, label: "Give me a hint", hint: "A nudge, not the answer", prompt: "Give me a hint" },
  { id: "quiz", icon: Brain02Icon, label: "Quiz me", hint: "Three quick questions", prompt: "Quiz me" },
  { id: "plan", icon: Calendar03Icon, label: "Make a study plan", hint: "A week, laid out", prompt: "Make a study plan" },
];

type Msg = { id: number; role: "user" | "sen"; text: string; added?: boolean };

/** In-page chat with Sen. Anything Sen says can be dropped straight into the note. */
export function AskSenBox({ x, y, pageTitle, onClose, onImport, initial }: { x: number; y: number; pageTitle: string; onClose: () => void; onImport: (text: string) => void; initial?: string }) {
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [draft, setDraft] = useState("");
  const [thinking, setThinking] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const end = useRef<HTMLDivElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const [note, setNote] = useState<string | null>(null);
  const dictation = useDictation((chunk) => setDraft((t) => (t && !t.endsWith(" ") ? `${t} ${chunk}` : `${t}${chunk}`)));
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    input.current?.focus();
    return () => clearTimeout(timer.current);
  }, []);
  const sentInitial = useRef(false);
  useEffect(() => {
    if (initial && !sentInitial.current) {
      sentInitial.current = true;
      send(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [msgs, thinking]);

  const [cmdIdx, setCmdIdx] = useState(0);
  const [cmdOff, setCmdOff] = useState(false);
  const slashing = draft.startsWith("/") && !draft.includes("\n") && !cmdOff;
  const q = slashing ? draft.slice(1).toLowerCase() : "";
  const cmds = slashing ? COMMANDS.filter((c) => c.id.startsWith(q) || c.label.toLowerCase().includes(q)) : [];
  const cmdActive = Math.min(cmdIdx, Math.max(0, cmds.length - 1));
  const runCmd = (c: (typeof COMMANDS)[number]) => {
    setCmdIdx(0);
    send(c.prompt);
  };

  const send = (text?: string) => {
    const t = (text ?? draft).trim();
    if (!t || thinking) return;
    dictation.stop();
    setNote(null);
    const id = Date.now();
    setMsgs((m) => [...m, { id, role: "user", text: t }]);
    setDraft("");
    setThinking(true);
    timer.current = setTimeout(() => {
      setMsgs((m) => [...m, { id: id + 1, role: "sen", text: replyFor(t, pageTitle) }]);
      setThinking(false);
    }, 800);
  };

  const onFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > 20_000) return setNote(`${f.name} is too big. Keep it under 20 KB.`);
    try {
      const body = await f.text();
      if (/\u0000/.test(body)) return setNote("That doesn't look like a text file.");
      const lang = f.name.split(".").pop() ?? "";
      setNote(null);
      setDraft((t) => `${t ? `${t}\n\n` : ""}${f.name}:\n\`\`\`${lang}\n${body.replace(/\n+$/, "")}\n\`\`\``);
      input.current?.focus();
    } catch {
      setNote("Couldn't read that file.");
    }
  };

  const add = (m: Msg) => {
    onImport(m.text);
    setMsgs((all) => all.map((x) => (x.id === m.id ? { ...x, added: true } : x)));
  };

  const w = typeof window !== "undefined" ? window : null;
  const [pos, setPos] = useState<{ l: number; t: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const left = pos?.l ?? Math.max(12, Math.min(x, (w?.innerWidth ?? 1200) - 420));
  const top = pos?.t ?? Math.max(12, Math.min(y + 8, (w?.innerHeight ?? 800) - 420));
  const onDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    drag.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onDragMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const r = box.current?.getBoundingClientRect();
    if (!d || !r) return;
    setPos({
      l: Math.max(8, Math.min(e.clientX - d.dx, window.innerWidth - r.width - 8)),
      t: Math.max(8, Math.min(e.clientY - d.dy, window.innerHeight - 80)),
    });
  };
  const onDragEnd = () => {
    drag.current = null;
  };

  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const rs = useRef<{ x: number; y: number; w: number; h: number } | null>(null);
  const onResizeStart = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    rs.current = { x: e.clientX, y: e.clientY, w: r.width, h: r.height };
    e.currentTarget.setPointerCapture(e.pointerId);
    e.preventDefault();
  };
  const onResizeMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = rs.current;
    if (!d) return;
    setSize({
      w: Math.max(320, Math.min(d.w + e.clientX - d.x, window.innerWidth - left - 8)),
      h: Math.max(260, Math.min(d.h + e.clientY - d.y, window.innerHeight - top - 8)),
    });
  };
  const onResizeEnd = () => {
    rs.current = null;
  };

  return (
    <div
      ref={box}
      data-popup
      role="dialog"
      aria-label="Ask Sen"
      className="l2-rise fixed z-[70] flex max-w-[calc(100vw-24px)] flex-col overflow-hidden rounded-3xl border border-line bg-elevated"
      style={{ left, top, width: size?.w ?? 400, height: size?.h, maxHeight: size ? undefined : 420 }}
      onKeyDown={(e) => e.key === "Escape" && (e.stopPropagation(), onClose())}
    >
      <div onPointerDown={onDragStart} onPointerMove={onDragMove} onPointerUp={onDragEnd} onPointerCancel={onDragEnd} className="relative flex cursor-grab touch-none select-none items-center gap-3 bg-accent-soft/50 px-4 pb-3 pt-4 active:cursor-grabbing">
        <span aria-hidden className="absolute left-1/2 top-1.5 h-1 w-8 -translate-x-1/2 rounded-full bg-fg-subtle/25" />
        <SenOrb size={38} state={thinking ? "thinking" : "idle"} />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Ask Sen</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-fg-muted">
            <span className={`size-1.5 rounded-full ${thinking ? "bg-[#f59e0b] motion-safe:animate-pulse" : "bg-success"}`} />
            {thinking ? "Thinking…" : "Online · reads this page"}
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 place-items-center rounded-full text-fg-muted transition-colors hover:bg-panel hover:text-fg">
          <Icon icon={Cancel01Icon} size={15} />
        </button>
      </div>

      <div className="thin-scroll flex min-h-0 flex-1 flex-col gap-2.5 overflow-y-auto px-4 py-3">
        {msgs.length === 0 && (
          <div className="py-2">
            <p className="text-[15px] font-medium tracking-[-0.01em] text-fg">What do you want to figure out?</p>
            <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">Whatever I answer, you can add to this page with one tap. Type <kbd className="rounded-md bg-subtle px-1.5 py-0.5 text-[12px] font-semibold text-fg-muted">/</kbd> for shortcuts.</p>
          </div>
        )}
        {msgs.map((m) =>
          m.role === "user" ? (
            <p key={m.id} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-accent px-3.5 py-2 text-[13px] leading-relaxed text-white">{m.text}</p>
          ) : (
            <div key={m.id} className="flex max-w-[96%] items-start gap-2">
              <SenOrb size={24} className="mt-0.5 shrink-0" />
              <div className="min-w-0 rounded-2xl rounded-tl-md bg-subtle px-3.5 py-2.5">
                <p className="whitespace-pre-wrap text-[13px] leading-relaxed text-fg">{m.text}</p>
              <button type="button" onClick={() => add(m)} disabled={m.added} className="mt-2 inline-flex h-7 items-center gap-1.5 rounded-lg bg-panel px-2.5 text-[12px] font-medium text-fg-muted hover:bg-accent-soft hover:text-fg disabled:text-success disabled:hover:bg-panel">
                <Icon icon={m.added ? Tick02Icon : NoteAddIcon} size={13} strokeWidth={m.added ? 3 : undefined} /> {m.added ? "Added to notes" : "Add to notes"}
              </button>
              </div>
            </div>
          ),
        )}
        {thinking && (
          <span className="ml-8 flex w-fit items-center gap-1 rounded-2xl rounded-tl-md bg-subtle px-3 py-2.5" aria-label="Sen is thinking">
            {[0, 1, 2].map((i) => (
              <span key={i} className="size-1.5 rounded-full bg-fg-subtle motion-safe:animate-bounce" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </span>
        )}
        <div ref={end} />
      </div>

      {cmds.length > 0 && (
        <div role="listbox" aria-label="Shortcuts" className="mx-2.5 mb-1 rounded-2xl bg-subtle p-1">
          {cmds.map((c, n) => (
            <button key={c.id} type="button" role="option" aria-selected={n === cmdActive} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setCmdIdx(n)} onClick={() => runCmd(c)} className={`flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors ${n === cmdActive ? "bg-panel" : ""}`}>
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-panel text-fg-muted">
                <Icon icon={c.icon} size={16} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-fg">{c.label}</span>
                <span className="block text-[11.5px] text-fg-subtle">{c.hint}</span>
              </span>
              <span className="text-[11.5px] text-fg-subtle">/{c.id}</span>
            </button>
          ))}
        </div>
      )}

      <form onSubmit={(e) => (e.preventDefault(), send())} className="m-3 mt-1 flex items-end gap-1 rounded-2xl border border-transparent bg-subtle p-1.5 transition-colors focus-within:border-accent/50 focus-within:bg-panel">
        <input ref={file} type="file" hidden accept=".txt,.md,.py,.js,.jsx,.ts,.tsx,.java,.c,.cpp,.h,.go,.rs,.json,.csv,text/*" onChange={onFile} />
        <button type="button" onClick={() => file.current?.click()} aria-label="Attach a file or code" title="Attach code or notes (text files)" className="grid size-10 shrink-0 place-items-center rounded-xl text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
          <Icon icon={Attachment01Icon} size={18} />
        </button>
        <textarea
          ref={input}
          value={draft}
          rows={1}
          onChange={(e) => (setDraft(e.target.value), setCmdOff(false), setCmdIdx(0))}
          onKeyDown={(e) => {
            if (cmds.length) {
              if (e.key === "ArrowDown") return e.preventDefault(), setCmdIdx((cmdActive + 1) % cmds.length);
              if (e.key === "ArrowUp") return e.preventDefault(), setCmdIdx((cmdActive - 1 + cmds.length) % cmds.length);
              if (e.key === "Enter" || e.key === "Tab") return e.preventDefault(), runCmd(cmds[cmdActive]);
              if (e.key === "Escape") return e.preventDefault(), e.stopPropagation(), setCmdOff(true);
            }
            if (e.key === "Enter" && !e.shiftKey) return e.preventDefault(), send();
          }}
          placeholder={dictation.listening ? "Listening… just talk." : "Ask Sen, or type / for shortcuts"}
          aria-label="Ask Sen"
          className="max-h-24 min-h-10 flex-1 resize-none rounded-xl bg-transparent px-2.5 py-2.5 text-[13.5px] text-fg outline-none placeholder:text-fg-subtle"
        />
        {dictation.supported && (
          <button
            type="button"
            onClick={dictation.toggle}
            aria-pressed={dictation.listening}
            aria-label={dictation.listening ? "Stop listening" : "Speak your message"}
            title={dictation.listening ? "Stop" : "Speak instead of typing"}
            className={`relative grid size-10 shrink-0 place-items-center rounded-xl transition-colors ${dictation.listening ? "bg-[#ef4444]/10 text-[#dc2626]" : "text-fg-subtle hover:bg-hover hover:text-fg"}`}
          >
            {dictation.listening && <span aria-hidden className="absolute inset-0 animate-ping rounded-xl bg-[#ef4444]/20 motion-reduce:hidden" />}
            <Icon icon={Mic01Icon} size={18} />
          </button>
        )}
        <button type="submit" disabled={!draft.trim() || thinking} aria-label="Send" className="grid size-10 shrink-0 place-items-center rounded-full bg-accent text-white hover:bg-accent-hover transition-[opacity,transform] hover:opacity-90 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:opacity-40 disabled:active:scale-100">
          <Icon icon={ArrowUp02Icon} size={16} />
        </button>
      </form>
      {(note || dictation.error || (dictation.listening && dictation.interim)) && (
        <p className="px-4 pb-3 text-[12px] italic text-fg-subtle">{note ?? dictation.error ?? dictation.interim}</p>
      )}
      <div
        onPointerDown={onResizeStart}
        onPointerMove={onResizeMove}
        onPointerUp={onResizeEnd}
        onPointerCancel={onResizeEnd}
        role="separator"
        aria-label="Resize"
        className="absolute bottom-0 right-0 z-10 grid size-5 cursor-nwse-resize touch-none place-items-end p-1 text-fg-subtle/60 hover:text-fg-muted"
      >
        <svg width="9" height="9" viewBox="0 0 9 9" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden>
          <path d="M8 1L1 8M8 5L5 8" />
        </svg>
      </div>
    </div>
  );
}
