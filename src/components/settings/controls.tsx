"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** A settings section: a heading, a line of context and a soft card of rows. */
export function Section({ title, description, children, className }: { title: string; description?: string; children: ReactNode; className?: string }) {
  return (
    <section className={cn("min-w-0", className)}>
      <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">{title}</h2>
      {description && <p className="mt-1 max-w-[60ch] text-[13.5px] leading-relaxed text-fg-muted">{description}</p>}
      <div className="mt-5 flex flex-col gap-5">{children}</div>
    </section>
  );
}

/** A group of rows inside a section. */
export function Group({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-5">
      {title && <h3 className="mb-4 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">{title}</h3>}
      <div className="flex flex-col gap-5">{children}</div>
    </div>
  );
}

/** One setting: label and hint on the left, the control on the right. */
export function Row({ label, hint, children, stack = false }: { label: string; hint?: string; children: ReactNode; stack?: boolean }) {
  return (
    <div className={cn("flex gap-4", stack ? "flex-col" : "items-center justify-between")}>
      <div className="min-w-0">
        <p className="text-[14px] font-medium text-fg">{label}</p>
        {hint && <p className="mt-0.5 max-w-[52ch] text-[13px] leading-snug text-fg-muted">{hint}</p>}
      </div>
      <div className={cn("shrink-0", stack && "w-full")}>{children}</div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative h-6 w-10 shrink-0 rounded-full transition-colors", checked ? "bg-accent" : "bg-line-strong")}
    >
      <span className={cn("absolute left-0.5 top-0.5 size-5 rounded-full bg-white transition-transform duration-200", checked && "translate-x-4")} />
    </button>
  );
}

/** A small pill group for choosing one of a few options. */
export function Choice<T extends string | number>({ value, onChange, options, label }: { value: T; onChange: (v: T) => void; options: { id: T; label: string }[]; label: string }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap gap-0.5 rounded-xl bg-subtle p-1">
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={String(o.id)}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o.id)}
            className={cn("h-8 rounded-lg px-3 text-[13px] font-medium transition-colors", on ? "bg-panel text-fg" : "text-fg-muted hover:text-fg")}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Field({ label, value, onChange, placeholder, prefix, readOnly, type = "text", multiline }: { label: string; value: string; onChange?: (v: string) => void; placeholder?: string; prefix?: string; readOnly?: boolean; type?: string; multiline?: boolean }) {
  const cls = "w-full bg-transparent px-3 text-[14px] text-fg outline-none placeholder:text-fg-subtle read-only:text-fg-muted";
  return (
    <label className="block min-w-0">
      <span className="mb-1.5 block text-[13px] font-medium text-fg-muted">{label}</span>
      <span className={cn("flex items-center rounded-xl border border-line bg-panel transition-colors focus-within:border-accent", readOnly && "bg-subtle")}>
        {prefix && <span className="pl-3 text-[14px] text-fg-subtle">{prefix}</span>}
        {multiline ? (
          <textarea value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} readOnly={readOnly} rows={3} className={cn(cls, "resize-none py-2.5")} />
        ) : (
          <input type={type} value={value} onChange={(e) => onChange?.(e.target.value)} placeholder={placeholder} readOnly={readOnly} className={cn(cls, "h-10", prefix && "pl-1")} />
        )}
      </span>
    </label>
  );
}

export const btnSecondary = "inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg";
export const btnPrimary = "inline-flex h-9 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold transition-[background-color,transform] active:scale-[0.98] btn-primary";
