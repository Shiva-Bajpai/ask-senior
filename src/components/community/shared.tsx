"use client";

import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { people } from "./data";

export function Person({ id, size = 32, presence }: { id: string; size?: number; presence?: "studying" | "online" | "offline" }) {
  const p = people[id];
  return (
    <span className="relative inline-flex shrink-0" style={{ width: size, height: size }}>
      <span
        aria-hidden="true"
        style={{ "--h": p.hue, fontSize: size * 0.36 } as CSSProperties}
        className="pin-tile grid size-full place-items-center rounded-full font-semibold tracking-[-0.01em]"
      >
        {p.initials}
      </span>
      {presence && presence !== "offline" && (
        <span
          title={presence === "studying" ? "Studying now" : "Online"}
          className={cn("absolute -bottom-px -right-px size-2.5 rounded-full ring-2 ring-panel", presence === "studying" ? "bg-success" : "bg-accent")}
        />
      )}
    </span>
  );
}

export function Stack({ ids, extra, size = 24 }: { ids: string[]; extra?: number; size?: number }) {
  return (
    <ul className="flex -space-x-1.5" aria-label="Members">
      {ids.slice(0, 4).map((id) => (
        <li key={id} className="rounded-full ring-2 ring-panel">
          <Person id={id} size={size} />
        </li>
      ))}
      {!!extra && extra > 0 && (
        <li style={{ width: size, height: size }} className="grid place-items-center rounded-full bg-subtle text-[10px] font-medium tabular-nums text-fg-muted ring-2 ring-panel">
          +{extra}
        </li>
      )}
    </ul>
  );
}

export function LiveDot() {
  return (
    <span className="relative flex size-1.5">
      <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
      <span className="relative inline-flex size-1.5 rounded-full bg-success" />
    </span>
  );
}

export function CommunityHeader({ title, description, action, active }: { title: string; description: string; action?: ReactNode; active: "rooms" | "friends" }) {
  const tabs = [
    { id: "rooms", label: "Study rooms", href: "/community/rooms" },
    { id: "friends", label: "Friends", href: "/community/friends" },
  ];
  return (
    <header className="border-b border-line pb-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">{title}</h1>
          <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">{description}</p>
        </div>
        {action}
      </div>
      <nav aria-label="Community sections" className="-mb-px mt-5 flex gap-1 lg:hidden">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={t.href}
            aria-current={t.id === active ? "page" : undefined}
            className={cn("rounded-lg px-2.5 py-1.5 text-[13px] font-medium transition-colors", t.id === active ? "bg-active text-fg" : "text-fg-muted hover:bg-hover")}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function Segmented<T extends string>({ value, onChange, options, label, full = false }: { value: T; onChange: (v: T) => void; options: { id: T; label: string; count?: number; icon?: ReactNode }[]; label: string; full?: boolean }) {
  return (
    <div role="tablist" aria-label={label} className={cn("gap-0.5 rounded-xl bg-subtle p-0.5", full ? "flex w-full" : "inline-flex")}>
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          role="tab"
          aria-selected={value === o.id}
          onClick={() => onChange(o.id)}
          className={cn(
            "inline-flex h-8 items-center gap-1.5 rounded-[10px] px-3 text-[13px] font-medium transition-colors",
            full && "flex-1 justify-center",
            value === o.id ? "bg-panel text-fg shadow-raised" : "text-fg-muted hover:text-fg",
          )}
        >
          {o.label}
          {o.icon}
          {o.count !== undefined && <span className="text-[11.5px] tabular-nums text-fg-subtle">{o.count}</span>}
        </button>
      ))}
    </div>
  );
}

export const primaryBtn =
  "inline-flex h-9 shrink-0 items-center gap-2 rounded-xl px-3.5 text-[13.5px] font-semibold transition-[background-color,transform] active:scale-[0.98] btn-primary";
export const ghostBtn =
  "inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg";

export function Rail({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-line bg-panel p-4">
      <header className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-[13.5px] font-semibold text-fg">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
