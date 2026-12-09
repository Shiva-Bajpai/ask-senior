"use client";

import {
  ArrowDown01Icon,
  ArrowExpand01Icon,
  ArrowLeft01Icon,
  Brain02Icon,
  Cancel01Icon,
  Delete02Icon,
  Heading01Icon,
  Heading02Icon,
  Heading03Icon,
  HighlighterIcon,
  LeftToRightListBulletIcon,
  LeftToRightListNumberIcon,
  CheckListIcon,
  QuoteDownIcon,
  SourceCodeIcon,
  SeparatorHorizontalIcon,
  TextStrikethroughIcon,
  Mic01Icon,
  MinusSignIcon,
  PlusSignIcon,
  Search01Icon,
  CodeIcon,
  FunctionIcon,
  GitBranchIcon,
  GridTableIcon,
  HashtagIcon,
  Layers01Icon,
  Tag01Icon,
  TextIcon,
  TextBoldIcon,
  TextItalicIcon,
  TextUnderlineIcon,
  Tick02Icon,
  VolumeHighIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { CONCEPTS } from "@/lib/learn2/graph";
import { keyTerms, type RecallPrompt } from "@/lib/learn2/recall";
import { l2, labelOf, useL2, type Note } from "@/lib/learn2/store";
import { Icon } from "../ui";
import { AskSenBox } from "./ask-sen-box";
import { RecallOverlay } from "./recall-overlay";
import { SenOrb } from "./sen-orb";
import { useDictation } from "./use-dictation";
import "./learn2.css";

// ---------- helpers ----------

const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const toHtml = (n: Note) => n.html ?? (n.text ? n.text.split(/\n+/).map((l) => `<p>${esc(l) || "<br>"}</p>`).join("") : "<p><br></p>");
const when = (t: number) => new Date(t).toLocaleDateString(undefined, { day: "numeric", month: "short" });
const firstLine = (t: string) => t.replace(/\*\*/g, "").split("\n").find((l) => l.trim())?.trim() ?? "";
const nameOf = (n: Note) => n.title?.trim() || firstLine(n.text).slice(0, 60) || "Untitled";
const words = (t: string) => (t.trim() ? t.trim().split(/\s+/).length : 0);

const TEMPLATES: { id: string; label: string; hint: string; html: string }[] = [
  { id: "lesson", label: "Lesson notes", hint: "Idea, example, trap", html: "<h2>The idea</h2><p><br></p><h2>An example</h2><p><br></p><h2>Where it goes wrong</h2><p><br></p>" },
  { id: "teach", label: "Teach-back draft", hint: "Explain it to a friend", html: "<h2>In one sentence</h2><p><br></p><h2>Explained simply</h2><p><br></p><h2>What I'm still unsure about</h2><ul class=\"l2-todo\"><li>&#8203;</li></ul>" },
  { id: "doubts", label: "Doubt log", hint: "Questions to ask Sen", html: "<h2>Things I don't get yet</h2><ul class=\"l2-todo\"><li>&#8203;</li></ul><h2>Things that clicked</h2><ul><li><br></li></ul>" },
];

const ASK_BLOCKS = [
  { id: "ask", label: "Ask Sen", hint: "Chat, then add answers to notes", prompt: undefined },
];

type Block = { id: string; label: string; hint: string; run: () => void };

const BLOCK_ICON: Record<string, IconSvgElement> = {
  h1: Heading01Icon,
  h2: Heading02Icon,
  h3: Heading03Icon,
  ul: LeftToRightListBulletIcon,
  ol: LeftToRightListNumberIcon,
  todo: CheckListIcon,
  quote: QuoteDownIcon,
  code: SourceCodeIcon,
  hr: SeparatorHorizontalIcon,
  text: TextIcon,
};

function blockOf(node: Node | null, root: HTMLElement): Node | null {
  let n: Node | null = node;
  while (n && n.parentNode !== root) n = n.parentNode;
  return n;
}

// ---------- page ----------

export function NotebookView() {
  const state = useL2();
  const [openId, setOpenId] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [focus, setFocus] = useState(false);
  const [sen, setSen] = useState(false);
  const [booted, setBooted] = useState(false);
  const [delId, setDelId] = useState<string | null>(null);

  const notes = state.notes;
  const sorted = useMemo(() => [...notes].sort((a, b) => (b.updated ?? b.at) - (a.updated ?? a.at)), [notes]);
  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return t ? sorted.filter((n) => `${n.title ?? ""} ${n.text}`.toLowerCase().includes(t)) : sorted;
  }, [sorted, q]);
  const open = notes.find((n) => n.id === openId) ?? null;

  useEffect(() => {
    const want = new URLSearchParams(window.location.search).get("note");
    setOpenId(want);
    setBooted(true);
  }, []);

  // On a wide screen always have something open.
  useEffect(() => {
    if (!booted || openId || !sorted.length) return;
    if (window.matchMedia("(min-width: 1024px)").matches) setOpenId(sorted[0].id);
  }, [booted, openId, sorted]);

  const select = (id: string | null) => {
    setOpenId(id);
    const u = new URL(window.location.href);
    if (id) u.searchParams.set("note", id);
    else u.searchParams.delete("note");
    window.history.replaceState(null, "", u);
  };

  const create = (html?: string, title?: string) => {
    const id = l2.addNote("", undefined, { title: title ?? "", html: html ?? "<p><br></p>", updated: Date.now() });
    select(id);
  };

  useEffect(() => {
    if (!focus) return;
    const key = (e: KeyboardEvent) => e.key === "Escape" && !(e.target as HTMLElement)?.closest?.("[data-popup]") && setFocus(false);
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [focus]);

  const list = (
    <aside aria-label="Pages" className={cn("flex min-h-0 w-full shrink-0 flex-col rounded-2xl border border-line bg-panel lg:w-[280px]", open ? "hidden lg:flex" : "flex")}>
      <div className="flex items-center gap-2 p-3">
        <div className="relative min-w-0 flex-1">
          <Icon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pages" aria-label="Search pages" className="h-9 w-full rounded-xl border border-line bg-panel pl-9 pr-3 text-[13.5px] text-fg outline-none placeholder:text-fg-subtle focus:border-accent" />
        </div>
        <button type="button" onClick={() => create()} aria-label="New page" title="New page" className="grid size-9 shrink-0 place-items-center rounded-xl bg-accent-soft text-accent-fg transition-colors hover:bg-accent hover:text-white active:scale-95">
          <Icon icon={PlusSignIcon} size={17} />
        </button>
      </div>
      <ul className="thin-scroll min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {shown.length === 0 && <li className="px-3 py-6 text-center text-[13px] text-fg-subtle">{q ? "No page matches that." : "No pages yet."}</li>}
        {shown.map((n) => (
          <li key={n.id} className="group/row relative">
            {delId === n.id ? (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-danger/[0.07] px-3 py-2.5">
                <span className="min-w-0 truncate text-[13px] text-fg">Delete this page?</span>
                <span className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      l2.removeNote(n.id);
                      if (openId === n.id) select(null);
                      setDelId(null);
                    }}
                    className="h-7 rounded-full bg-danger px-3 text-[12.5px] font-semibold text-white"
                  >
                    Delete
                  </button>
                  <button type="button" onClick={() => setDelId(null)} className="h-7 rounded-full px-2.5 text-[12.5px] text-fg-muted hover:bg-hover">
                    Keep
                  </button>
                </span>
              </div>
            ) : (
              <>
                <button type="button" onClick={() => select(n.id)} aria-current={n.id === openId} className={cn("block w-full rounded-xl py-2.5 pl-3 pr-9 text-left transition-colors", n.id === openId ? "bg-hover" : "hover:bg-hover/60")}>
                  <span className="block truncate text-[13.5px] font-medium text-fg">{nameOf(n)}</span>
                  <span className="mt-0.5 flex items-center gap-1.5 text-[11.5px] text-fg-subtle">
                    {when(n.updated ?? n.at)}
                    {n.concept && <span className="truncate">· {labelOf(n.concept)}</span>}
                    <span className="ml-auto shrink-0">{words(n.text)} w</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setDelId(n.id)}
                  aria-label={`Delete ${nameOf(n)}`}
                  title="Delete page"
                  className="absolute right-1.5 top-2 grid size-7 place-items-center rounded-lg text-fg-subtle opacity-0 transition-opacity hover:bg-danger/10 hover:text-danger focus-visible:opacity-100 group-hover/row:opacity-100 max-lg:opacity-100"
                >
                  <Icon icon={Delete02Icon} size={14} />
                </button>
              </>
            )}
          </li>
        ))}
      </ul>
    </aside>
  );

  return (
    <div className={cn(focus ? "fixed inset-0 z-[60] flex flex-col bg-canvas" : "mx-auto flex h-[calc(100dvh-136px)] w-full max-w-[1400px] flex-col px-4 py-3 sm:px-6 lg:h-[calc(100dvh-72px)] lg:px-8")}>
      <header className={cn("flex items-center gap-3", open ? "pb-3" : "lg:hidden", focus && "px-4 pt-3 sm:px-6")}>
        {open && (
          <button type="button" onClick={() => select(null)} aria-label="Back to pages" className="grid size-9 place-items-center rounded-xl border border-line text-fg-muted hover:bg-hover lg:hidden">
            <Icon icon={ArrowLeft01Icon} size={17} />
          </button>
        )}
        <h1 className="sr-only">Notebook</h1>
        <div className="flex-1" />
        {open && (
          <>
            <button type="button" onClick={() => setSen((v) => !v)} aria-pressed={sen} className={cn("inline-flex h-9 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium transition-colors xl:hidden", sen ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:bg-hover")}>
              <SenOrb size={20} /> Sen
            </button>
          </>
        )}
      </header>

      <div className={cn("flex min-h-0 flex-1 gap-4", focus && "px-4 pb-4 sm:px-6")}>
        {!focus && list}
        {open ? (
          <Editor key={open.id} note={open} focus={focus} toggleFocus={() => setFocus((v) => !v)} senOpen={sen} setSenOpen={setSen} onDelete={() => (l2.removeNote(open.id), select(null))} />
        ) : (
          <section className="hidden min-w-0 flex-1 items-center justify-center rounded-2xl border border-dashed border-line-strong p-8 lg:flex">
            <div className="max-w-[440px] text-center">
              <SenOrb size={56} className="mx-auto" />
              <h2 className="mt-4 text-[22px] font-semibold tracking-[-0.02em] text-fg">A place to think on paper</h2>
              <p className="mt-2 text-[14.5px] leading-relaxed text-fg-muted">Write it in your own words. Type <kbd className="rounded border border-line bg-panel px-1.5 text-[12px] font-semibold">/</kbd> for headings, lists, code and more. Sen reads along and can quiz you on what you wrote.</p>
              <div className="mt-5 grid gap-2 text-left">
                <button type="button" onClick={() => create()} className="btn-primary flex items-center gap-3 rounded-2xl px-4 py-3 text-[14px] font-semibold">
                  <Icon icon={PlusSignIcon} size={17} /> Blank page
                </button>
                {TEMPLATES.map((t) => (
                  <button key={t.id} type="button" onClick={() => create(t.html, t.label)} className="flex items-center gap-3 rounded-2xl border border-line bg-panel px-4 py-3 text-left hover:bg-hover">
                    <span className="flex-1">
                      <span className="block text-[14px] font-medium text-fg">{t.label}</span>
                      <span className="block text-[12.5px] text-fg-subtle">{t.hint}</span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

// ---------- editor ----------

function Editor({ note, focus, toggleFocus, senOpen, setSenOpen, onDelete }: { note: Note; focus: boolean; toggleFocus: () => void; senOpen: boolean; setSenOpen: (v: boolean) => void; onDelete: () => void }) {
  const ed = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [saved, setSaved] = useState<"saved" | "saving">("saved");
  const [plain, setPlain] = useState(note.text);
  const [empty, setEmpty] = useState(!note.text.trim());
  const [outline, setOutline] = useState<{ level: number; text: string; i: number }[]>([]);
  const [active, setActive] = useState({ b: false, i: false, u: false, block: "" });
  const [slash, setSlash] = useState<{ x: number; y: number; q: string; idx: number } | null>(null);
  const [recall, setRecall] = useState<RecallPrompt[] | null>(null);
  const [reading, setReading] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [ask, setAsk] = useState<{ x: number; y: number; prompt?: string; k: number } | null>(null);
  const askRange = useRef<Range | null>(null);
  const [name, setName] = useState(note.title ?? "");

  const exec = useCallback((cmd: string, val?: string) => {
    ed.current?.focus();
    document.execCommand(cmd, false, val);
    queueMicrotask(() => ed.current?.dispatchEvent(new Event("input", { bubbles: true })));
  }, []);

  const readOutline = useCallback(() => {
    const el = ed.current;
    if (!el) return;
    setOutline([...el.querySelectorAll("h1,h2,h3")].map((h, i) => ({ level: Number(h.tagName[1]), text: h.textContent?.trim() ?? "", i })).filter((h) => h.text));
  }, []);

  // Load the body once. After that the DOM is the source of truth, so React never rewrites what you are typing.
  useEffect(() => {
    const el = ed.current;
    if (!el) return;
    el.innerHTML = toHtml(note);
    // The saved page may hold a heading or block with no plain text yet: judge emptiness from what is actually on the page.
    setEmpty(!el.innerText.replace(/\u200b/g, "").trim() && !el.querySelector("hr,pre,ul,ol,h1,h2,h3,blockquote,img,table"));
    document.execCommand("defaultParagraphSeparator", false, "p");
    readOutline();
    if (!note.title && !note.text) title.current?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const persist = useCallback(
    (nextName?: string) => {
      const el = ed.current;
      if (!el) return;
      const text = el.innerText.replace(/​/g, "").trim();
      setPlain(text);
      setEmpty(!text && !el.querySelector("hr,pre,ul,ol,h1,h2,h3,blockquote,img,table"));
      readOutline();
      setSaved("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        l2.updateNote(note.id, { html: el.innerHTML, text, title: nextName ?? name, updated: Date.now() });
        setSaved("saved");
      }, 500);
    },
    [note.id, name, readOutline],
  );

  useEffect(
    () => () => {
      if (timer.current) {
        clearTimeout(timer.current);
        const el = ed.current;
        if (el) l2.updateNote(note.id, { html: el.innerHTML, text: el.innerText.replace(/​/g, "").trim(), updated: Date.now() });
      }
      window.speechSynthesis?.cancel();
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  // Toolbar state follows the caret.
  useEffect(() => {
    const sync = () => {
      const s = window.getSelection();
      if (!s?.anchorNode || !ed.current?.contains(s.anchorNode)) return;
      setActive({
        b: document.queryCommandState("bold"),
        i: document.queryCommandState("italic"),
        u: document.queryCommandState("underline"),
        block: String(document.queryCommandValue("formatBlock")).toLowerCase().replace(/[<>]/g, ""),
      });
    };
    document.addEventListener("selectionchange", sync);
    return () => document.removeEventListener("selectionchange", sync);
  }, []);

  const dict = useDictation((chunk) => {
    ed.current?.focus();
    document.execCommand("insertText", false, `${chunk} `);
    ed.current?.dispatchEvent(new Event("input", { bubbles: true }));
  });

  // Blocks: used by the toolbar, the "/" menu and the markdown shortcuts.
  const openAsk = useCallback((prompt?: string) => {
    const s = window.getSelection();
    const r = s && s.rangeCount ? s.getRangeAt(0).cloneRange() : null;
    askRange.current = r;
    const rect = r?.getBoundingClientRect();
    const el = ed.current?.getBoundingClientRect();
    setAsk({ x: rect && rect.left ? rect.left : (el?.left ?? 80), y: rect && rect.bottom ? rect.bottom : (el?.top ?? 120) + 40, prompt, k: Date.now() });
  }, []);

  const BLOCKS: Block[] = useMemo(
    () => [
      { id: "h1", label: "Heading 1", hint: "Big section title", run: () => exec("formatBlock", "<h1>") },
      { id: "h2", label: "Heading 2", hint: "Section", run: () => exec("formatBlock", "<h2>") },
      { id: "h3", label: "Heading 3", hint: "Sub-section", run: () => exec("formatBlock", "<h3>") },
      { id: "ul", label: "Bulleted list", hint: "Simple list", run: () => exec("insertUnorderedList") },
      { id: "ol", label: "Numbered list", hint: "Steps in order", run: () => exec("insertOrderedList") },
      { id: "todo", label: "To-do list", hint: "Tick things off", run: () => exec("insertHTML", '<ul class="l2-todo"><li>&#8203;</li></ul>') },
      { id: "quote", label: "Quote", hint: "Pull something out", run: () => exec("formatBlock", "<blockquote>") },
      { id: "code", label: "Code block", hint: "Monospace, keeps spacing", run: () => exec("formatBlock", "<pre>") },
      { id: "hr", label: "Divider", hint: "A line across the page", run: () => exec("insertHorizontalRule") },
      { id: "text", label: "Plain text", hint: "Back to a paragraph", run: () => exec("formatBlock", "<p>") },
      ...ASK_BLOCKS.map((a) => ({ id: a.id, label: a.label, hint: a.hint, run: () => openAsk(a.prompt) })),
    ],
    [exec, openAsk],
  );
  const visible = slash
    ? [...BLOCKS.filter((b) => b.id.startsWith("ask")), ...BLOCKS.filter((b) => !b.id.startsWith("ask"))].filter((b) => (b.label + b.id).toLowerCase().includes(slash.q.toLowerCase()))
    : [];

  const importFromSen = (text: string) => {
    const esc = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    const html = text
      .trim()
      .split(/\n{2,}/)
      .map((para) => `<p>${esc(para).replace(/\n/g, "<br>")}</p>`)
      .join("");
    const el = ed.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (askRange.current && el.contains(askRange.current.startContainer)) {
      sel?.removeAllRanges();
      sel?.addRange(askRange.current);
    } else {
      const r = document.createRange();
      r.selectNodeContents(el);
      r.collapse(false);
      sel?.removeAllRanges();
      sel?.addRange(r);
    }
    document.execCommand("insertHTML", false, html);
    if (sel && sel.rangeCount) askRange.current = sel.getRangeAt(0).cloneRange();
    el.dispatchEvent(new Event("input", { bubbles: true }));
  };

  const closeSlash = () => setSlash(null);
  const applyBlock = (b: Block) => {
    const s = window.getSelection();
    if (s?.anchorNode && s.anchorNode.nodeType === 3) {
      const t = s.anchorNode.textContent ?? "";
      const at = t.slice(0, s.anchorOffset).lastIndexOf("/");
      if (at >= 0) {
        const r = document.createRange();
        r.setStart(s.anchorNode, at);
        r.setEnd(s.anchorNode, s.anchorOffset);
        r.deleteContents();
      }
    }
    closeSlash();
    b.run();
  };

  const updateSlash = () => {
    const s = window.getSelection();
    if (!s || !s.anchorNode || s.anchorNode.nodeType !== 3 || !ed.current?.contains(s.anchorNode)) return closeSlash();
    const t = (s.anchorNode.textContent ?? "").slice(0, s.anchorOffset);
    const at = t.lastIndexOf("/");
    if (at < 0 || (at > 0 && !/\s/.test(t[at - 1]))) return closeSlash();
    const query = t.slice(at + 1);
    if (/\s/.test(query)) return closeSlash();
    const r = s.getRangeAt(0).cloneRange();
    const rect = r.getBoundingClientRect();
    setSlash((cur) => ({ x: rect.left, y: rect.bottom, q: query, idx: cur && cur.q === query ? cur.idx : 0 }));
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (slash && visible.length) {
      if (e.key === "ArrowDown") return e.preventDefault(), setSlash({ ...slash, idx: (slash.idx + 1) % visible.length });
      if (e.key === "ArrowUp") return e.preventDefault(), setSlash({ ...slash, idx: (slash.idx - 1 + visible.length) % visible.length });
      if (e.key === "Enter" || e.key === "Tab") return e.preventDefault(), applyBlock(visible[slash.idx]);
    }
    if (slash && e.key === "Escape") return e.preventDefault(), closeSlash();

    // Markdown shortcuts: "# ", "## ", "- ", "1. ", "> ", "[] " at the start of a line.
    if (e.key === " " && !e.metaKey && !e.ctrlKey) {
      const s = window.getSelection();
      const node = s?.anchorNode;
      if (node && node.nodeType === 3 && ed.current) {
        const blk = blockOf(node, ed.current);
        const line = (blk?.textContent ?? "").slice(0, s!.anchorOffset);
        const map: Record<string, string> = { "#": "h1", "##": "h2", "###": "h3", "-": "ul", "*": "ul", "1.": "ol", ">": "quote", "[]": "todo", "```": "code" };
        const hit = map[line];
        if (hit && (blk?.textContent ?? "") === line && blk?.nodeName !== "PRE") {
          e.preventDefault();
          const r = document.createRange();
          r.setStart(node, 0);
          r.setEnd(node, s!.anchorOffset);
          r.deleteContents();
          BLOCKS.find((b) => b.id === hit)?.run();
          return;
        }
      }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") e.preventDefault();
  };

  const onClickBody = (e: React.MouseEvent) => {
    const li = (e.target as HTMLElement).closest("ul.l2-todo > li") as HTMLElement | null;
    if (li && e.nativeEvent.offsetX < 26 && e.target === li) {
      li.dataset.done = li.dataset.done === "true" ? "false" : "true";
      ed.current?.dispatchEvent(new Event("input", { bubbles: true }));
    }
  };

  const highlight = () => {
    const s = window.getSelection();
    const t = s?.toString();
    if (!t) return;
    const inMark = s?.anchorNode?.parentElement?.closest("mark");
    if (inMark) exec("insertHTML", esc(inMark.textContent ?? t));
    else exec("insertHTML", `<mark>${esc(t)}</mark>`);
  };

  const read = () => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    if (reading) {
      synth.cancel();
      return setReading(false);
    }
    const u = new SpeechSynthesisUtterance(plain || "This page is empty.");
    u.onend = () => setReading(false);
    synth.speak(u);
    setReading(true);
  };

  const quizMe = () => {
    const body = plain.replace(/\n+/g, " ");
    const keys = keyTerms(body, 7);
    setRecall([
      {
        kind: "explain",
        q: `You wrote a page called "${name.trim() || nameOf(note)}". Without looking, what were its main ideas?`,
        model: body.length > 420 ? `${body.slice(0, 417)}…` : body,
        keys,
        hint: "Start with the one idea the page is really about.",
      },
    ]);
  };

  const terms = useMemo(() => keyTerms(plain, 8), [plain]);
  const wc = words(plain);
  const topic = note.concept ? labelOf(note.concept) : "no topic";

  const senBody = (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <SenOrb size={44} state={reading ? "speaking" : saved === "saving" ? "thinking" : "idle"} />
        <div className="min-w-0">
          <p className="text-[14px] font-semibold text-fg">Sen <span className="font-normal text-fg-subtle">-</span> Your AI Senior</p>
          <p className="truncate text-[12px] text-fg-subtle" aria-live="polite">
            {reading ? "Reading it back to you…" : saved === "saving" ? "Reading what you just wrote…" : empty ? "Ready when you are." : terms[0] ? `Following your thread on "${terms[0]}".` : "Reading along."}
          </p>
        </div>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          { l: "words", v: wc },
          { l: "min read", v: Math.max(1, Math.round(wc / 200)) },
          { l: "headings", v: outline.length },
        ].map((x) => (
          <div key={x.l} className="rounded-xl bg-subtle px-2 py-2.5">
            <dd className="text-[18px] font-semibold tabular-nums text-fg">{x.v}</dd>
            <dt className="text-[11px] text-fg-subtle">{x.l}</dt>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={quizMe} disabled={wc < 12} className="inline-flex h-10 items-center justify-center gap-2 btn-primary rounded-full px-4 text-[13.5px] font-semibold active:scale-[0.98]">
          <Icon icon={Brain02Icon} size={16} /> Quiz me on this page
        </button>
        <button type="button" onClick={read} disabled={wc < 1} className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-line px-4 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg disabled:opacity-50">
          <Icon icon={VolumeHighIcon} size={16} /> {reading ? "Stop reading" : "Read it back to me"}
        </button>
        {wc < 12 && <p className="text-[12px] leading-relaxed text-fg-subtle">Write a few lines and I can quiz you on them.</p>}
      </div>
      {terms.length > 0 && (
        <section>
          <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">What this page leans on</p>
          <p className="flex flex-wrap gap-1.5">
            {terms.map((t) => (
              <span key={t} className="rounded-full border border-line bg-panel px-2.5 py-0.5 text-[12px] font-medium text-fg-muted">
                {t}
              </span>
            ))}
          </p>
        </section>
      )}
      {outline.length > 0 && (
        <section>
          <p className="mb-2 text-[11.5px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Outline</p>
          <ul className="flex flex-col">
            {outline.map((h) => (
              <li key={h.i}>
                <button
                  type="button"
                  onClick={() => ed.current?.querySelectorAll("h1,h2,h3")[h.i]?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="block w-full truncate rounded-lg px-2 py-1 text-left text-[13px] text-fg-muted hover:bg-hover hover:text-fg"
                  style={{ paddingLeft: 8 + (h.level - 1) * 12 }}
                >
                  {h.text}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  const Tb = ({ label, on, onClick, children }: { label: string; on?: boolean; onClick: () => void; children: React.ReactNode }) => (
    <button type="button" aria-label={label} title={label} aria-pressed={on} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className={cn("grid size-8 place-items-center rounded-lg transition-all active:scale-90", on ? "bg-panel text-fg shadow-[0_1px_2px_rgb(0_0_0/0.12),0_0_0_1px_var(--line)]" : "text-fg-muted hover:bg-panel hover:text-fg")}>
      {children}
    </button>
  );
  const Group = ({ children }: { children: React.ReactNode }) => <div className="flex shrink-0 items-center gap-0.5 rounded-xl bg-subtle p-1">{children}</div>;

  return (
    <>
      <section className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-line bg-panel">
        <div className="thin-scroll flex items-center gap-2 overflow-x-auto border-b border-line px-3 py-2.5" role="toolbar" aria-label="Formatting">
          <Group>
            <Tb label="Bold  ⌘B" on={active.b} onClick={() => exec("bold")}>
              <Icon icon={TextBoldIcon} size={17} />
            </Tb>
            <Tb label="Italic  ⌘I" on={active.i} onClick={() => exec("italic")}>
              <Icon icon={TextItalicIcon} size={17} />
            </Tb>
            <Tb label="Underline  ⌘U" on={active.u} onClick={() => exec("underline")}>
              <Icon icon={TextUnderlineIcon} size={17} />
            </Tb>
            <Tb label="Strikethrough" onClick={() => exec("strikeThrough")}>
              <Icon icon={TextStrikethroughIcon} size={17} />
            </Tb>
            <Tb label="Highlight" onClick={highlight}>
              <Icon icon={HighlighterIcon} size={17} className="text-[#ca8a04]" />
            </Tb>
          </Group>
          {dict.supported && (
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={dict.toggle} aria-pressed={dict.listening} className={cn("inline-flex h-9 shrink-0 items-center gap-2 rounded-xl px-3 text-[13px] font-medium transition-colors", dict.listening ? "bg-[#ef4444]/10 text-[#dc2626]" : "bg-subtle text-fg-muted hover:bg-hover hover:text-fg")}>
              {dict.listening ? <span className="size-2 animate-pulse rounded-full bg-[#ef4444]" /> : <Icon icon={Mic01Icon} size={16} />}
              {dict.listening ? "Listening…" : "Dictate"}
            </button>
          )}
          <span className="ml-auto" />
          <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={toggleFocus} aria-pressed={focus} className={cn("inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border px-3 text-[13px] font-medium transition-colors", focus ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:bg-hover")}>
              <Icon icon={focus ? Cancel01Icon : ArrowExpand01Icon} size={15} /> {focus ? "Exit focus" : "Focus"}
            </button>
          <span className="inline-flex shrink-0 items-center gap-1.5 pl-2 text-[12px] text-fg-subtle" aria-live="polite">
            <span className={cn("size-1.5 rounded-full transition-colors", saved === "saving" ? "animate-pulse bg-[#f59e0b]" : "bg-success")} />
            {saved === "saving" ? "Saving…" : "Saved"}
          </span>
        </div>

        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto" onClick={(e) => e.target === e.currentTarget && ed.current?.focus()}>
          <div className="mx-auto w-full max-w-[760px] px-6 pb-40 pt-8 sm:px-10 sm:pt-12">
            <input
              ref={title}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                persist(e.target.value);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  ed.current?.focus();
                }
              }}
              placeholder="Untitled"
              aria-label="Page title"
              className="w-full bg-transparent text-[34px] font-bold leading-tight tracking-[-0.03em] text-fg outline-none placeholder:text-fg-subtle/60 sm:text-[40px]"
            />
            <div className="mb-6 mt-3 flex flex-wrap items-center gap-x-3 gap-y-2 text-[12.5px] text-fg-subtle">
              <TopicPicker value={note.concept} onChange={(id) => l2.updateNote(note.id, { concept: id })} />
              <span>Started {when(note.at)}</span>
              <span>· {wc} words</span>
              {confirmDel ? (
                <span className="ml-auto inline-flex items-center gap-1">
                  <button type="button" onClick={onDelete} className="h-7 rounded-full bg-danger px-3 text-[12.5px] font-semibold text-white">
                    Delete page
                  </button>
                  <button type="button" onClick={() => setConfirmDel(false)} className="h-7 rounded-full px-2.5 text-[12.5px] hover:bg-hover">
                    Keep
                  </button>
                </span>
              ) : (
                <button type="button" onClick={() => setConfirmDel(true)} aria-label="Delete this page" className="ml-auto grid size-7 place-items-center rounded-full hover:bg-hover hover:text-danger">
                  <Icon icon={Delete02Icon} size={15} />
                </button>
              )}
            </div>

            <div
              ref={ed}
              contentEditable
              suppressContentEditableWarning
              role="textbox"
              aria-multiline="true"
              aria-label="Page body"
              data-placeholder="Start writing, or type / for blocks…"
              data-empty={empty}
              spellCheck
              className="l2-prose"
              onInput={() => {
                persist();
                updateSlash();
              }}
              onKeyDown={onKeyDown}
              onKeyUp={(e) => !["ArrowDown", "ArrowUp", "Enter", "Tab", "Escape"].includes(e.key) && updateSlash()}
              onClick={onClickBody}
              onBlur={closeSlash}
              onPaste={(e) => {
                e.preventDefault();
                document.execCommand("insertText", false, e.clipboardData.getData("text/plain"));
              }}
            />
            {dict.interim && <p className="mt-2 text-[15px] italic text-fg-subtle">{dict.interim}</p>}
            {dict.error && <p className="mt-2 text-[12.5px] text-fg-muted">{dict.error}</p>}
          </div>
        </div>
      </section>

      <aside aria-label="Sen" className="thin-scroll hidden w-[300px] shrink-0 overflow-y-auto rounded-2xl border border-line bg-panel p-4 xl:block">
        {senBody}
      </aside>

      {senOpen && (
        <div className="fixed inset-0 z-[65] flex items-end justify-center xl:hidden" data-popup>
          <div aria-hidden onClick={() => setSenOpen(false)} className="absolute inset-0 animate-fade bg-black/[0.04] backdrop-blur-md" />
          <div role="dialog" aria-modal="true" aria-label="Sen" className="thin-scroll relative max-h-[78dvh] w-full max-w-[520px] animate-pop overflow-y-auto rounded-t-3xl border border-line bg-panel p-5">
            <button type="button" onClick={() => setSenOpen(false)} aria-label="Close" className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-fg-muted hover:bg-hover">
              <Icon icon={Cancel01Icon} size={18} />
            </button>
            {senBody}
          </div>
        </div>
      )}

      {slash && visible.length > 0 && (
        <div
          data-popup
          role="listbox"
          aria-label="Blocks"
          className="thin-scroll l2-rise fixed z-[80] max-h-[300px] w-[260px] overflow-y-auto rounded-2xl border border-line bg-elevated p-1.5 shadow-pop"
          style={{ left: Math.min(slash.x, (typeof window !== "undefined" ? window.innerWidth : 1200) - 276), top: Math.min(slash.y + 8, (typeof window !== "undefined" ? window.innerHeight : 800) - 316) }}
        >
          {visible.map((b, n) => (
            <button key={b.id} type="button" role="option" aria-selected={n === slash.idx} onMouseDown={(e) => e.preventDefault()} onMouseEnter={() => setSlash({ ...slash, idx: n })} onClick={() => applyBlock(b)} className={cn("flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition-colors", n === slash.idx && "bg-hover")}>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-panel text-fg-muted">
                {b.id.startsWith("ask") ? <SenOrb size={26} /> : <Icon icon={BLOCK_ICON[b.id] ?? TextIcon} size={17} />}
              </span>
              <span className="min-w-0">
                <span className="block text-[13.5px] font-medium text-fg">{b.label}</span>
                <span className="block text-[12px] text-fg-subtle">{b.hint}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {ask && <AskSenBox key={ask.k} initial={ask.prompt} x={ask.x} y={ask.y} pageTitle={name.trim() || nameOf(note)} onClose={() => (setAsk(null), ed.current?.focus())} onImport={importFromSen} />}

      {recall && <RecallOverlay prompts={recall} topic="your page" onClose={() => setRecall(null)} onSaveNote={() => {}} onFinish={() => {}} />}
      <span className="sr-only">{topic}</span>
    </>
  );
}

const DOMAIN_ICON: Record<string, IconSvgElement> = {
  foundations: FunctionIcon,
  arrays: GridTableIcon,
  hashing: HashtagIcon,
  linear: Layers01Icon,
  trees: GitBranchIcon,
  dp: CodeIcon,
};

// ---------- topic picker (our own dropdown, not the browser's) ----------

function TopicPicker({ value, onChange }: { value?: string; onChange: (id: string | undefined) => void }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [idx, setIdx] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const options = useMemo(() => {
    const t = q.trim().toLowerCase();
    const all = [{ id: "", label: "No topic", icon: Tag01Icon }, ...CONCEPTS.map((c) => ({ id: c.id, label: c.label, icon: DOMAIN_ICON[c.domain] ?? CodeIcon }))];
    return t ? all.filter((o) => o.label.toLowerCase().includes(t)) : all;
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ("");
      setIdx(Math.max(0, options.findIndex((o) => o.id === (value ?? ""))));
      queueMicrotask(() => input.current?.focus());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    listRef.current?.children[idx]?.scrollIntoView({ block: "nearest" });
  }, [idx, open]);

  const pick = (id: string) => {
    onChange(id || undefined);
    setOpen(false);
  };

  return (
    <span className="relative" data-popup>
      <button type="button" onClick={() => setOpen((v) => !v)} aria-haspopup="listbox" aria-expanded={open} className="inline-flex h-7 items-center gap-1.5 rounded-lg border border-line bg-panel pl-3 pr-2 text-[12.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
        {value ? labelOf(value) : "No topic"}
        <Icon icon={ArrowDown01Icon} size={13} className={cn("transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <>
          <div aria-hidden onClick={() => setOpen(false)} className="fixed inset-0 z-20" />
          <div className="l2-rise absolute left-0 top-full z-30 mt-2 w-[250px] overflow-hidden rounded-2xl border border-line bg-elevated shadow-pop">
            <div className="relative border-b border-line p-2">
              <Icon icon={Search01Icon} size={14} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <input
                ref={input}
                value={q}
                onChange={(e) => (setQ(e.target.value), setIdx(0))}
                onKeyDown={(e) => {
                  if (e.key === "ArrowDown") return e.preventDefault(), setIdx((idx + 1) % Math.max(1, options.length));
                  if (e.key === "ArrowUp") return e.preventDefault(), setIdx((idx - 1 + options.length) % Math.max(1, options.length));
                  if (e.key === "Enter") return e.preventDefault(), options[idx] && pick(options[idx].id);
                  if (e.key === "Escape") return e.preventDefault(), e.stopPropagation(), setOpen(false);
                }}
                placeholder="Find a topic"
                aria-label="Find a topic"
                className="h-8 w-full rounded-lg bg-subtle pl-8 pr-2 text-[13px] text-fg outline-none placeholder:text-fg-subtle"
              />
            </div>
            <ul ref={listRef} role="listbox" aria-label="Topics" className="thin-scroll max-h-[260px] overflow-y-auto p-1.5">
              {options.length === 0 && <li className="px-3 py-4 text-center text-[12.5px] text-fg-subtle">No topic like that.</li>}
              {options.map((o, n) => {
                const on = (value ?? "") === o.id;
                return (
                  <li key={o.id || "none"} role="option" aria-selected={on}>
                    <button type="button" onMouseEnter={() => setIdx(n)} onClick={() => pick(o.id)} className={cn("flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-[13.5px] transition-colors", n === idx && "bg-hover", on ? "font-semibold text-fg" : "text-fg-muted")}>
                      <Icon icon={o.icon} size={16} className={on ? "text-fg" : "text-fg-subtle"} />
                      <span className="flex-1 truncate">{o.label}</span>
                      {on && <Icon icon={Tick02Icon} size={14} strokeWidth={3} className="text-success" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </span>
  );
}
