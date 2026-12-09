"use client";

import { ArrowExpand01Icon, ArrowLeft01Icon, Brain02Icon, Cancel01Icon, Delete02Icon, Message01Icon, Mic01Icon, MoreVerticalIcon, PlusSignIcon, SentIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { keyTerms } from "@/lib/learn2/recall";
import { l2, labelOf, type Note } from "@/lib/learn2/store";
import { currentUser } from "@/lib/user";
import { Icon } from "../ui";
import { SenOrb } from "./sen-orb";
import { useDictation } from "./use-dictation";
import "./learn2.css";

const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
const titleOf = (t: string) => {
  const first = t.replace(/\*\*/g, "").split(/\n|(?<=[.!?])\s/)[0].trim();
  return first.length > 64 ? `${first.slice(0, 62)}…` : first;
};

/**
 * Sen's notebook. Write or dictate a note, grab one of Sen's suggestions, open any note to read it in full,
 * edit it, quiz yourself on it or ask Sen about it. The panel is only as tall as what's in it.
 */
export function NotesPanel({
  notes,
  concept,
  topic,
  suggestions,
  onClose,
  onQuiz,
  onAsk,
}: {
  notes: Note[];
  concept: string;
  topic: string;
  suggestions: string[];
  onClose: () => void;
  onQuiz: (n: Note) => void;
  onAsk: (n: Note) => void;
}) {
  const [text, setText] = useState("");
  const [all, setAll] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const voice = useDictation((c) => setText((t) => (t ? `${t} ${c}` : c)));
  const list = all ? notes : notes.filter((n) => n.concept === concept);
  const saved = useMemo(() => new Set(notes.map((n) => n.text.trim())), [notes]);
  const ideas = suggestions.filter((s) => !saved.has(s.trim())).slice(0, 3);
  const open = openId ? notes.find((n) => n.id === openId) ?? null : null;

  useEffect(() => {
    if (!open) area.current?.focus();
  }, [open]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (openId) setOpenId(null);
      else onClose();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [onClose, openId]);

  const add = () => {
    const t = text.trim();
    if (!t) return;
    voice.stop();
    l2.addNote(t, concept);
    setText("");
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-8" role="dialog" aria-modal="true" aria-label="Notes">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-black/[0.04] backdrop-blur-md" />
      <aside className="relative flex max-h-full w-[min(480px,100%)] animate-pop flex-col overflow-hidden rounded-3xl border border-line bg-panel">
        {open ? (
          <NoteDetail key={open.id} note={open} onBack={() => setOpenId(null)} onClose={onClose} onQuiz={() => onQuiz(open)} onAsk={() => onAsk(open)} onDelete={() => (l2.removeNote(open.id), setOpenId(null))} />
        ) : (
          <>
            <header className="flex items-center gap-3 px-5 pb-3 pt-4">
              <span className="grid size-9 shrink-0 place-items-center overflow-hidden rounded-full bg-accent-soft text-[13px] font-semibold text-accent-fg ring-2 ring-line">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {currentUser.avatar ? <img src={currentUser.avatar} alt="" className="size-full object-cover" /> : currentUser.initials}
              </span>
              <div className="min-w-0 flex-1">
                <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Your notebook</h2>
                <p className="truncate text-[12px] text-fg-subtle">{all ? `${notes.length} saved overall` : `${list.length} on ${topic}`}</p>
              </div>
              <Link href="/learn/notebook" onClick={onClose} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg">
                <Icon icon={ArrowExpand01Icon} size={14} /> Notebook
              </Link>
              <button type="button" onClick={onClose} aria-label="Close notes" className="grid size-9 place-items-center rounded-xl text-fg-muted hover:bg-hover">
                <Icon icon={Cancel01Icon} size={18} />
              </button>
            </header>

            <div className="thin-scroll min-h-0 overflow-y-auto px-5 pb-5">
              <div className="l2-composer rounded-2xl border bg-panel" data-busy={voice.listening}>
                <div className="rounded-[inherit] bg-panel p-3">
                  <textarea
                    ref={area}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                        e.preventDefault();
                        add();
                      }
                    }}
                    rows={2}
                    placeholder={voice.listening ? "Listening…" : "Jot something down, or speak it."}
                    aria-label="New note"
                    className="thin-scroll block max-h-40 w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-fg outline-none placeholder:text-fg-subtle"
                  />
                  {voice.interim && <p className="text-[13.5px] italic text-fg-subtle">{voice.interim}</p>}
                  <div className="mt-1.5 flex items-center gap-2">
                    {voice.supported && (
                      <button
                        type="button"
                        onClick={voice.toggle}
                        aria-pressed={voice.listening}
                        aria-label={voice.listening ? "Stop dictating" : "Dictate"}
                        className={cn("grid size-8 place-items-center rounded-full border transition-colors", voice.listening ? "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#dc2626]" : "border-line text-fg-muted hover:bg-hover")}
                      >
                        <Icon icon={Mic01Icon} size={15} />
                      </button>
                    )}
                    <button type="button" onClick={add} disabled={!text.trim()} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-fg px-3.5 text-[13px] font-semibold text-panel hover:opacity-85 disabled:bg-hover disabled:text-fg-subtle disabled:hover:opacity-100">
                      Save <Icon icon={SentIcon} size={14} />
                    </button>
                  </div>
                </div>
              </div>
              {voice.error && <p className="mt-2 text-[12.5px] text-fg-muted">{voice.error}</p>}

              {ideas.length > 0 && (
                <section className="mt-5" aria-label="Sen's suggestions">
                  <p className="mb-2 flex items-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">
                    <SenOrb size={20} /> Sen&apos;s picks for you
                  </p>
                  <ul className="flex flex-col gap-2">
                    {ideas.map((s) => (
                      <li key={s} className="flex items-start gap-3 rounded-2xl bg-subtle p-3">
                        <p className="min-w-0 flex-1 text-[13px] leading-relaxed text-fg-muted">{s.length > 170 ? `${s.slice(0, 168)}…` : s}</p>
                        <button type="button" onClick={() => l2.addNote(s, concept)} aria-label="Save this suggestion" title="Save to notes" className="grid size-7 shrink-0 place-items-center rounded-full border border-line bg-panel text-fg-muted hover:bg-hover hover:text-fg">
                          <Icon icon={PlusSignIcon} size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div className="mb-2 mt-5 flex items-center gap-1">
                {[
                  { v: false, l: "This topic" },
                  { v: true, l: "All notes" },
                ].map((t) => (
                  <button key={t.l} type="button" onClick={() => setAll(t.v)} aria-pressed={all === t.v} className={cn("h-7 rounded-full px-3 text-[12.5px] font-medium transition-colors", all === t.v ? "bg-fg text-panel" : "text-fg-muted hover:bg-hover")}>
                    {t.l}
                  </button>
                ))}
              </div>

              {list.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-line-strong px-4 py-5 text-center text-[13px] leading-relaxed text-fg-subtle">Nothing saved here yet. Add one above, or tap + on one of Sen&apos;s picks.</p>
              ) : (
                <ul className="flex flex-col gap-2">
                  {list.map((n) => (
                    <li key={n.id}>
                      <button type="button" onClick={() => setOpenId(n.id)} className="group block w-full rounded-2xl border border-line bg-panel px-4 py-3 text-left transition-colors hover:border-line-strong hover:bg-hover">
                        <span className="block text-[13.5px] font-medium leading-snug text-fg">{titleOf(n.text)}</span>
                        {n.text.length > titleOf(n.text).length + 4 && <span className="mt-1 line-clamp-2 block text-[12.5px] leading-snug text-fg-subtle">{n.text}</span>}
                        <span className="mt-2 flex items-center gap-2 text-[11.5px] text-fg-subtle">
                          {n.concept && <span className="rounded-full bg-subtle px-2 py-0.5 font-medium text-fg-muted">{labelOf(n.concept)}</span>}
                          {when(n.at)}
                          <span className="ml-auto opacity-0 transition-opacity group-hover:opacity-100">Open</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function NoteDetail({ note, onBack, onClose, onQuiz, onAsk, onDelete }: { note: Note; onBack: () => void; onClose: () => void; onQuiz: () => void; onAsk: () => void; onDelete: () => void }) {
  const [text, setText] = useState(note.text);
  const [menu, setMenu] = useState(false);
  const [sure, setSure] = useState(false);
  const dirty = text.trim() !== note.text.trim() && text.trim().length > 0;
  const terms = useMemo(() => keyTerms(note.text, 5), [note.text]);
  const voice = useDictation((c) => setText((t) => (t && !t.endsWith(" ") ? `${t} ${c}` : `${t}${c}`)));
  const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
  const item = "flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13.5px] font-medium transition-colors hover:bg-hover";

  return (
    <>
      <header className="flex items-center gap-1 px-3 pb-2 pt-3">
        <button type="button" onClick={onBack} aria-label="Back to notes" className="grid size-9 place-items-center rounded-xl text-fg-muted hover:bg-hover hover:text-fg">
          <Icon icon={ArrowLeft01Icon} size={18} />
        </button>
        <p className="min-w-0 flex-1 truncate px-1 text-[12.5px] text-fg-subtle">
          {note.concept ? labelOf(note.concept) : "Note"} · {when(note.at)}
        </p>
        <div className="relative">
          <button type="button" onClick={() => (setMenu((v) => !v), setSure(false))} aria-label="More" aria-expanded={menu} aria-haspopup="menu" className={cn("grid size-9 place-items-center rounded-xl text-fg-muted hover:bg-hover hover:text-fg", menu && "bg-hover text-fg")}>
            <Icon icon={MoreVerticalIcon} size={18} />
          </button>
          {menu && (
            <>
              <div aria-hidden onClick={() => setMenu(false)} className="fixed inset-0 z-10" />
              <div role="menu" className="l2-rise absolute right-0 top-full z-20 mt-1 w-[240px] rounded-2xl border border-line bg-elevated p-1.5 shadow-pop">
                <p className="flex items-center gap-2 px-3 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
                  <SenOrb size={20} /> Sen
                </p>
                <button type="button" role="menuitem" onClick={onQuiz} className={cn(item, "text-fg")}>
                  <Icon icon={Brain02Icon} size={17} className="text-fg-muted" /> Quiz me on this
                </button>
                <button type="button" role="menuitem" onClick={onAsk} className={cn(item, "text-fg")}>
                  <Icon icon={Message01Icon} size={17} className="text-fg-muted" /> Ask Sen about it
                </button>
                <div className="my-1.5 h-px bg-line" />
                <Link role="menuitem" href={`/learn/notebook?note=${note.id}`} onClick={onClose} className={cn(item, "text-fg")}>
                  <Icon icon={ArrowExpand01Icon} size={17} className="text-fg-muted" /> Open in notebook
                </Link>
                {sure ? (
                  <button type="button" role="menuitem" onClick={onDelete} className={cn(item, "bg-danger/10 text-danger hover:bg-danger/15")}>
                    <Icon icon={Delete02Icon} size={17} /> Yes, delete it
                  </button>
                ) : (
                  <button type="button" role="menuitem" onClick={() => setSure(true)} className={cn(item, "text-fg-muted hover:text-danger")}>
                    <Icon icon={Delete02Icon} size={17} /> Delete note
                  </button>
                )}
              </div>
            </>
          )}
        </div>
        <button type="button" onClick={onClose} aria-label="Close notes" className="grid size-9 place-items-center rounded-xl text-fg-muted hover:bg-hover">
          <Icon icon={Cancel01Icon} size={18} />
        </button>
      </header>

      <div className="thin-scroll min-h-0 overflow-y-auto px-5 pb-4">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          aria-label="Note"
          placeholder="Write something…"
          rows={Math.min(14, Math.max(6, Math.ceil(text.length / 40) + text.split("\n").length))}
          className="thin-scroll block w-full resize-none bg-transparent text-[16px] leading-[1.7] text-fg outline-none placeholder:text-fg-subtle"
        />
        {voice.interim && <p className="mt-1 text-[14px] italic text-fg-subtle">{voice.interim}</p>}
        {voice.error && <p className="mt-1 text-[12.5px] text-fg-muted">{voice.error}</p>}
        {terms.length > 0 && (
          <p className="mt-3 flex flex-wrap gap-1.5" aria-label="Key ideas">
            {terms.map((t) => (
              <span key={t} className="rounded-full bg-subtle px-2.5 py-0.5 text-[12px] font-medium text-fg-muted">
                #{t}
              </span>
            ))}
          </p>
        )}
      </div>

      <footer className="flex items-center gap-2 border-t border-line px-4 py-2.5">
        {voice.supported && (
          <button
            type="button"
            onClick={voice.toggle}
            aria-pressed={voice.listening}
            className={cn("inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-medium transition-colors", voice.listening ? "bg-[#ef4444]/10 text-[#dc2626]" : "text-fg-muted hover:bg-hover hover:text-fg")}
          >
            {voice.listening ? <span className="size-2 animate-pulse rounded-full bg-[#ef4444]" /> : <Icon icon={Mic01Icon} size={15} />}
            {voice.listening ? "Listening…" : "Dictate"}
          </button>
        )}
        <span className="text-[12px] text-fg-subtle">{wc} words</span>
        {dirty ? (
          <button type="button" onClick={() => l2.updateNote(note.id, text.trim())} className="ml-auto inline-flex h-8 items-center gap-1.5 rounded-full bg-fg px-3.5 text-[13px] font-semibold text-panel hover:opacity-85">
            <Icon icon={Tick02Icon} size={14} strokeWidth={3} /> Save changes
          </button>
        ) : (
          <span className="ml-auto text-[12px] text-fg-subtle">Saved</span>
        )}
      </footer>
    </>
  );
}
