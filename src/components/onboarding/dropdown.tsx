"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";

type Base = { label: string; placeholder: string; options: readonly string[] };
type Single = Base & { multi?: false; value: string; onChange: (v: string) => void };
type Multi = Base & { multi: true; values: string[]; max: number; onChange: (v: string[]) => void };

const OPTION = '[role="option"]:not([aria-disabled="true"])';

export function Dropdown(props: Single | Multi) {
  const { label, placeholder, options } = props;
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const uid = useId();

  const selected = props.multi ? props.values : props.value ? [props.value] : [];
  const display = selected.length ? selected.join(", ") : placeholder;

  function close(restore = true) {
    setOpen(false);
    if (restore) triggerRef.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    const target =
      panelRef.current?.querySelector<HTMLElement>('[aria-selected="true"]') ?? panelRef.current?.querySelector<HTMLElement>(OPTION);
    target?.focus({ preventScroll: true });
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [open]);

  function pick(opt: string) {
    if (props.multi) {
      const has = props.values.includes(opt);
      if (has) props.onChange(props.values.filter((v) => v !== opt));
      else if (props.values.length < props.max) props.onChange([...props.values, opt]);
    } else {
      props.onChange(opt);
      close();
    }
  }

  function onPanelKey(e: KeyboardEvent<HTMLDivElement>) {
    const items = Array.from(panelRef.current?.querySelectorAll<HTMLElement>(OPTION) ?? []);
    const i = items.indexOf(document.activeElement as HTMLElement);
    if (e.key === "Escape") {
      e.preventDefault();
      close();
    } else if (e.key === "Tab") {
      setOpen(false);
    } else {
      const next =
        e.key === "ArrowDown" ? Math.min(i + 1, items.length - 1)
        : e.key === "ArrowUp" ? Math.max(i - 1, 0)
        : e.key === "Home" ? 0
        : e.key === "End" ? items.length - 1
        : -1;
      if (next < 0) return;
      e.preventDefault();
      items[next]?.focus({ preventScroll: true });
    }
  }

  return (
    <div ref={rootRef} className="relative">
      <div id={`${uid}-label`} className="mb-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-fg-subtle">
        {label}
      </div>
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? `${uid}-list` : undefined}
        aria-labelledby={`${uid}-label`}
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          }
        }}
        className={cn(
          "flex h-11 w-full items-center gap-2 rounded-md border bg-panel/60 px-3.5 text-left text-[14px] transition-colors focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/15",
          open ? "border-accent" : "border-line hover:border-line-strong",
        )}
      >
        <span className={cn("min-w-0 flex-1 truncate", selected.length ? "text-fg" : "text-fg-subtle")}>{display}</span>
        {props.multi && (
          <span className="font-mono text-[11.5px] tabular-nums text-fg-subtle">
            {props.values.length}/{props.max}
          </span>
        )}
        <Icon icon={ArrowDown01Icon} size={16} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div
          ref={panelRef}
          id={`${uid}-list`}
          role="listbox"
          aria-multiselectable={props.multi || undefined}
          aria-labelledby={`${uid}-label`}
          onKeyDown={onPanelKey}
          className="thin-scroll absolute inset-x-0 top-full z-30 mt-1 max-h-60 animate-pop overflow-y-auto rounded-md border border-line-strong bg-elevated py-1 shadow-pop"
        >
          {options.map((opt) => {
            const on = selected.includes(opt);
            const locked = !!props.multi && !on && props.values.length >= props.max;
            return (
              <button
                key={opt}
                type="button"
                role="option"
                aria-selected={on}
                aria-disabled={locked || undefined}
                tabIndex={-1}
                onClick={() => !locked && pick(opt)}
                className={cn(
                  "flex h-10 w-full items-center gap-2 px-3.5 text-left text-[14px] transition-colors focus-visible:outline-none",
                  locked ? "cursor-not-allowed text-fg-subtle/60" : "hover:bg-hover focus-visible:bg-hover",
                  on && "text-accent-fg",
                )}
              >
                <span className="flex-1 truncate">{opt}</span>
                {on && <Icon icon={Tick02Icon} size={15} strokeWidth={2.4} />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
