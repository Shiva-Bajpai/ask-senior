"use client";

import { ArrowDown01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import type { Difficulty } from "@/lib/practice/data";
import { Icon, menuItem, popoverPanel } from "../ui";

export function Dropdown<T extends string>({ label, value, onChange, options, width = 210, radius = "rounded-xl" }: { label: string; value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; width?: number; radius?: string }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const cur = options.find((o) => o.id === value) ?? options[0];
  const active = value !== options[0].id;
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex h-9 items-center gap-2 border bg-panel px-3 text-[13px] font-medium transition-colors hover:border-line-strong",
          radius,
          active ? "border-accent text-accent-fg" : "border-line text-fg",
        )}
      >
        <span className={active ? "text-accent-fg/70" : "text-fg-subtle"}>{label}</span>
        <span className="max-w-[110px] truncate">{cur.label}</span>
        <Icon icon={ArrowDown01Icon} size={14} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" aria-label={label} style={{ width }} className={cn(popoverPanel, "thin-scroll left-0 top-full mt-1.5 max-h-[320px] overflow-y-auto")}>
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              role="option"
              aria-selected={o.id === value}
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
              className={cn(menuItem, "justify-between", o.id === value && "bg-hover text-fg")}
            >
              {o.label}
              {o.id === value && <Icon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export function DiffBadge({ d }: { d: Difficulty }) {
  const cls = d === "Easy" ? "bg-success/12 text-success" : d === "Medium" ? "bg-streak/15 text-streak" : "bg-danger/12 text-danger";
  return <span className={cn("inline-flex h-6 items-center rounded-full px-2.5 text-[12px] font-semibold", cls)}>{d}</span>;
}

export function StatusMark({ state }: { state: "solved" | "attempted" | "todo" }) {
  if (state === "solved")
    return (
      <span title="Solved" className="grid size-[18px] place-items-center rounded-full bg-success text-white">
        <Icon icon={Tick02Icon} size={11} strokeWidth={3.2} />
      </span>
    );
  if (state === "attempted")
    return (
      <span title="Attempted" className="relative grid size-[18px] place-items-center rounded-full border-2 border-streak">
        <span className="size-1.5 rounded-full bg-streak" />
      </span>
    );
  return <span title="Not started" className="size-[18px] rounded-full border-2 border-line-strong" />;
}
