"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { SenLive, type SenMood } from "../sen-live";

const noop = () => () => {};
const dateFmt = new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long" });

export function useGreeting() {
  return useSyncExternalStore(
    noop,
    () => {
      const h = new Date().getHours();
      return h < 5 ? "Up late" : h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
    },
    () => "Hello",
  );
}

export function useDateLabel() {
  return useSyncExternalStore(noop, () => dateFmt.format(new Date()), () => "Today");
}

export function HomeHeader({
  eyebrow,
  title,
  sen,
  status,
  mood = "focus",
}: {
  mood?: SenMood;
  eyebrow: string;
  title: React.ReactNode;
  sen: ReactNode;
  status?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-fg-subtle">{eyebrow}</p>
        <h1 className="mt-1 text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">{title}</h1>
        <p className="mt-2.5 flex max-w-[62ch] items-start gap-2.5 text-[14.5px] leading-relaxed text-fg-muted">
          <span className="mt-0.5">
            <SenLive mood={mood} size={20} />
          </span>
          <span aria-live="polite">{sen}</span>
        </p>
      </div>
      {status}
    </header>
  );
}
