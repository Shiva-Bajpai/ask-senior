"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, RefreshIcon } from "@hugeicons/core-free-icons";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { Icon } from "../ui";
import { Badge3D } from "./badge-3d";
import type { BadgeKind, BadgeState } from "./streak-badge";

export type ViewerBadge = { n: number; name: string; kind: BadgeKind; state: BadgeState; blurb: string; status: string };

export function BadgeViewer({ badges, start, onClose }: { badges: ViewerBadge[]; start: number; onClose: () => void }) {
  const [i, setI] = useState(start);
  const [signal, setSignal] = useState(0);
  const closeRef = useRef<HTMLButtonElement>(null);
  const b = badges[i];

  useEffect(() => {
    closeRef.current?.focus();
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((x) => Math.min(badges.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [badges.length, onClose]);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim backdrop-blur-sm" />
      <div role="dialog" aria-modal="true" aria-label={`${b.name} badge`} className="relative w-full max-w-[460px] animate-pop overflow-hidden rounded-3xl bg-[#0b1220] text-white shadow-pop">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(62%_46%_at_50%_36%,rgb(0_163_255/0.2),transparent_72%),linear-gradient(180deg,rgb(255_255_255/0.045),transparent_38%)]" />

        <div className="relative flex items-start justify-between px-6 pt-5">
          <div>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-white/45">{b.n}-day streak badge</p>
            <h2 className="mt-1 text-[26px] font-semibold leading-none tracking-[-0.035em]">{b.name}</h2>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} aria-label="Close" className="grid size-9 place-items-center rounded-full bg-white/10 text-white/80 transition-colors hover:bg-white/15 hover:text-white">
            <Icon icon={Cancel01Icon} size={16} />
          </button>
        </div>

        <div className="relative mx-auto mt-2 aspect-square w-[min(360px,82vw)]">
          <Badge3D key={b.kind} kind={b.kind} state="earned" rollSignal={signal} className="size-full" />
          {b.state !== "earned" && (
            <span className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/10 px-3 py-1 text-[11.5px] font-medium text-white/70 ring-1 ring-white/15 backdrop-blur">Preview of the unlocked badge</span>
          )}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-24 bottom-6 h-3 rounded-[50%] bg-black/30 blur-xl" />
        </div>

        <div className="relative px-6 pb-6 text-center">
          <span className={cn("inline-flex h-7 items-center rounded-full px-3 text-[12.5px] font-semibold", b.state === "earned" ? "bg-[#34d399]/15 text-[#6ee7b7]" : b.state === "next" ? "bg-[#f59e0b]/15 text-[#fcd34d]" : "bg-white/10 text-white/60")}>{b.status}</span>
          <p className="mx-auto mt-3 max-w-[34ch] text-[13.5px] leading-relaxed text-white/60">{b.blurb}</p>

          <div className="mt-5 flex items-center justify-between gap-3">
            <button type="button" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0} aria-label="Previous badge" className="grid size-10 place-items-center rounded-xl bg-white/10 transition-colors hover:bg-white/15 disabled:opacity-30">
              <Icon icon={ArrowLeft01Icon} size={16} />
            </button>
            <div className="flex flex-col items-center gap-2">
              <button type="button" onClick={() => setSignal((s) => s + 1)} className="inline-flex h-10 items-center gap-2 rounded-xl bg-white px-4 text-[13.5px] font-semibold text-[#0b1220] transition-transform hover:bg-white/90 active:scale-[0.97]">
                <Icon icon={RefreshIcon} size={14} /> Roll
              </button>
              <p className="text-[11.5px] text-white/40">Drag to spin and flip it · click to roll</p>
            </div>
            <button type="button" onClick={() => setI((x) => Math.min(badges.length - 1, x + 1))} disabled={i === badges.length - 1} aria-label="Next badge" className="grid size-10 place-items-center rounded-xl bg-white/10 transition-colors hover:bg-white/15 disabled:opacity-30">
              <Icon icon={ArrowRight01Icon} size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
