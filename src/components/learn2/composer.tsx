"use client";

import { ArrowUp02Icon, Attachment01Icon, Mic01Icon, ViewIcon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import type { IconSvgElement } from "@hugeicons/react";
import { cn } from "@/lib/cn";
import { Icon } from "../ui";
import { useDictation } from "./use-dictation";
import "./learn2.css";

export type Command = { id: string; hint: string; icon: IconSvgElement; arg?: string; run: (arg: string) => void };

export type Chip = { label: string; primary?: boolean; icon?: IconSvgElement; onPick: () => void };

/** The prompt bar: an AI-glow border, a line of context ("Sen can see…") and the next-step chips right above it. */
export function Composer({
  onSubmit,
  placeholder = "Ask Sen anything…",
  chips,
  busy = false,
  context,
  size = "md",
  autoFocus = false,
  className,
  label = "Message Sen",
  chipsBelow = false,
  commands,
  voice = true,
  attach = true,
  beam = false,
}: {
  onSubmit: (text: string) => void;
  placeholder?: string;
  chips?: Chip[];
  busy?: boolean;
  context?: string;
  size?: "md" | "lg";
  autoFocus?: boolean;
  className?: string;
  label?: string;
  /** Show the suggestion chips under the input instead of above it. */
  chipsBelow?: boolean;
  /** Slash commands. Type "/" to open the menu. */
  commands?: Command[];
  /** Show a mic button that types what you say into the box. */
  voice?: boolean;
  /** Paperclip: drop a text or code file into the box so Sen can look at it. */
  attach?: boolean;
  /** A slow brand-blue gradient beam circles the send button. Used on the Home prompt. */
  beam?: boolean;
}) {
  const [text, setText] = useState("");
  const [idx, setIdx] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const dictation = useDictation((chunk) => setText((t) => (t && !t.endsWith(" ") ? `${t} ${chunk}` : `${t}${chunk}`)));
  const ref = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [text]);

  useEffect(() => {
    if (autoFocus) ref.current?.focus();
  }, [autoFocus]);

  const file = useRef<HTMLInputElement>(null);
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
      setText((t) => `${t ? `${t}\n\n` : ""}${f.name}:\n\`\`\`${lang}\n${body.replace(/\n+$/, "")}\n\`\`\``);
      ref.current?.focus();
    } catch {
      setFileErr("Couldn't read that file.");
    }
  };

  const slashing = !!commands?.length && text.startsWith("/") && !text.includes("\n");
  const head = slashing ? text.slice(1).split(" ")[0].toLowerCase() : "";
  const arg = slashing && text.includes(" ") ? text.slice(text.indexOf(" ") + 1).trim() : "";
  const exact = slashing ? commands!.find((c) => c.id === head) : undefined;
  const menu = slashing && !dismissed && !(exact && text.includes(" ")) ? commands!.filter((c) => c.id.startsWith(head) || c.hint.toLowerCase().includes(head)) : [];
  const active = Math.min(idx, Math.max(0, menu.length - 1));

  const runCommand = (c: Command, a: string) => {
    if (c.arg && !a) {
      setText(`/${c.id} `);
      setDismissed(false);
      ref.current?.focus();
      return;
    }
    setText("");
    setIdx(0);
    c.run(a);
  };

  const send = () => {
    const t = text.trim();
    if (!t) return;
    if (slashing && exact) return runCommand(exact, arg);
    if (busy) return;
    dictation.stop();
    onSubmit(t);
    setText("");
  };

  const openMenu = () => {
    setDismissed(false);
    setText((t) => (t.startsWith("/") ? t : "/"));
    ref.current?.focus();
  };

  const chipRow = chips && chips.length > 0 && (
    <div className={cn("thin-scroll -mx-2 -mb-2 flex gap-2 overflow-x-auto px-2 pb-2 pt-1", chipsBelow ? "mt-2" : "mb-1")} role="group" aria-label="Suggested next steps">
      {chips.map((c) => (
        <button
          key={c.label}
          type="button"
          onClick={c.onPick}
          disabled={busy}
          className={cn(
            "l2-rise group inline-flex h-10 shrink-0 items-center gap-2 rounded-full border pl-3.5 pr-4 text-[13.5px] font-medium transition-all duration-150 active:scale-[0.97] disabled:opacity-50",
            c.primary
              ? "l2-chip-primary border-transparent font-semibold text-white"
              : "border-line bg-panel text-fg-muted shadow-[0_1px_0_rgb(0_0_0/0.03)] hover:border-accent/40 hover:bg-accent-soft/50 hover:text-fg",
          )}
        >
          {c.icon && <Icon icon={c.icon} size={15} className={c.primary ? "" : "text-fg-subtle transition-colors group-hover:text-accent"} />}
          {c.label}
        </button>
      ))}
    </div>
  );

  return (
    <div className={className}>
      {!chipsBelow && chipRow}
      <div className="relative">
        {menu.length > 0 && (
          <div role="listbox" aria-label="Commands" className="thin-scroll l2-rise absolute inset-x-0 bottom-full z-30 mb-2 max-h-[300px] overflow-y-auto rounded-2xl border border-line bg-elevated p-1.5 shadow-pop">
            <p className="px-2.5 pb-1 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">Commands</p>
            {menu.map((c, n) => (
              <button
                key={c.id}
                type="button"
                role="option"
                aria-selected={n === active}
                onMouseEnter={() => setIdx(n)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => runCommand(c, "")}
                className={cn("flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors", n === active ? "bg-hover" : "")}
              >
                <span className={cn("grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-panel", n === active ? "text-fg" : "text-fg-muted")}>
                  <Icon icon={c.icon} size={16} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-medium text-fg">
                    /{c.id}
                    {c.arg && <span className="ml-1.5 font-normal text-fg-subtle">{c.arg}</span>}
                  </span>
                  <span className="block truncate text-[12.5px] text-fg-subtle">{c.hint}</span>
                </span>
                {n === active && <kbd className="rounded-md border border-line bg-panel px-1.5 py-0.5 text-[11px] text-fg-subtle">Enter</kbd>}
              </button>
            ))}
          </div>
        )}
      <div data-busy={busy} className={cn("l2-composer border bg-panel shadow-raised transition-[border-color,box-shadow] duration-200", size === "lg" ? "rounded-[22px]" : "rounded-2xl")}>
        <div className={cn("relative z-[1] flex items-end gap-2 rounded-[inherit] bg-panel", size === "lg" ? "p-2 pl-3" : "p-2 pl-2.5")}>
          {attach && (
            <>
              <input ref={file} type="file" hidden accept=".txt,.md,.py,.js,.jsx,.ts,.tsx,.java,.c,.cpp,.h,.go,.rs,.json,.csv,text/*" onChange={onFile} />
              <button type="button" onClick={() => file.current?.click()} aria-label="Attach a file or code" title="Attach code or notes (text files)" className="mb-0.5 grid size-8 shrink-0 place-items-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg">
                <Icon icon={Attachment01Icon} size={18} />
              </button>
            </>
          )}
          <label htmlFor="l2-composer" className="sr-only">
            {label}
          </label>
          <textarea
            id="l2-composer"
            ref={ref}
            rows={1}
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setIdx(0);
              setDismissed(false);
            }}
            onKeyDown={(e) => {
              if (menu.length > 0 && !e.nativeEvent.isComposing) {
                if (e.key === "ArrowDown") return e.preventDefault(), setIdx((active + 1) % menu.length);
                if (e.key === "ArrowUp") return e.preventDefault(), setIdx((active - 1 + menu.length) % menu.length);
                if (e.key === "Tab" || (e.key === "Enter" && !e.shiftKey)) return e.preventDefault(), runCommand(menu[active], arg);
                if (e.key === "Escape") return e.preventDefault(), setDismissed(true);
              }
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault();
                send();
              }
            }}
            placeholder={dictation.listening ? "Listening… just talk." : placeholder}
            aria-autocomplete={commands ? "list" : undefined}
            className={cn(
              "thin-scroll max-h-40 min-h-[28px] flex-1 resize-none bg-transparent py-1.5 text-fg outline-none placeholder:text-fg-subtle",
              size === "lg" ? "text-[16px] leading-[1.5]" : "text-[15px] leading-[1.5]",
            )}
          />
          {voice && dictation.supported && (
            <button
              type="button"
              onClick={dictation.toggle}
              aria-pressed={dictation.listening}
              aria-label={dictation.listening ? "Stop listening" : "Speak your message"}
              title={dictation.listening ? "Stop" : "Speak instead of typing"}
              className={cn(
                "relative grid shrink-0 place-items-center rounded-full border transition-colors active:scale-95",
                size === "lg" ? "size-10" : "size-9",
                dictation.listening ? "border-[#ef4444]/40 bg-[#ef4444]/10 text-[#dc2626]" : "border-line text-fg-muted hover:bg-hover hover:text-fg",
              )}
            >
              {dictation.listening && <span aria-hidden className="absolute inset-0 animate-ping rounded-full bg-[#ef4444]/20 motion-reduce:hidden" />}
              <Icon icon={Mic01Icon} size={size === "lg" ? 19 : 17} className="relative" />
            </button>
          )}
          <span className={cn("relative inline-flex shrink-0 rounded-full", beam && "l2-beam-ring")}>
            <button
              type="button"
              onClick={send}
              disabled={!text.trim() || (busy && !exact)}
              aria-label="Send"
              className={cn("btn-primary grid shrink-0 place-items-center rounded-full active:scale-95", size === "lg" ? "size-10" : "size-9")}
            >
              <Icon icon={ArrowUp02Icon} size={size === "lg" ? 20 : 18} strokeWidth={2.2} />
            </button>
          </span>
        </div>
      </div>
      </div>
      {chipsBelow && chipRow}
      {dictation.listening && dictation.interim && <p className="mt-2 px-1 text-[13px] italic text-fg-subtle">{dictation.interim}</p>}
      {dictation.error && <p className="mt-2 px-1 text-[12.5px] text-fg-muted">{dictation.error}</p>}
      {fileErr && <p className="mt-2 px-1 text-[12.5px] text-fg-muted">{fileErr}</p>}
      {(context || (commands && commands.length > 0)) && (
        <p className="mt-2 flex items-center gap-1.5 px-1 text-[12px] text-fg-subtle">
          {context && (
            <>
              <Icon icon={ViewIcon} size={13} />
              <span className="min-w-0 truncate">
                Sen can see: <span className="font-medium text-fg-muted">{context}</span>
              </span>
            </>
          )}
          {commands && commands.length > 0 && (
            <button type="button" onClick={openMenu} className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-md px-1.5 py-0.5 hover:bg-hover hover:text-fg">
              Type <kbd className="rounded border border-line bg-panel px-1.5 text-[11px] font-semibold text-fg-muted">/</kbd> for commands
            </button>
          )}
        </p>
      )}
    </div>
  );
}
