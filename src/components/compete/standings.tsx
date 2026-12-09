"use client";

import { cn } from "@/lib/cn";
import { STANDINGS } from "@/lib/compete/contests-data";
import { people } from "../community/data";
import { Person } from "../community/shared";

/** Friends and a few others, with you slotted in by how many you solved and how long it took. */
export function Standings({ solved, penalty, title = "Standings" }: { solved: number; penalty: number; title?: string }) {
  const rows = [...STANDINGS.map((s) => ({ ...s, you: false })), { id: "you", name: "You", solved, penalty, you: true }].sort((a, b) => b.solved - a.solved || a.penalty - b.penalty);
  return (
    <section aria-label={title} className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-baseline justify-between">
        <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">{title}</h2>
        <span className="text-[12px] text-fg-subtle">You and your friends</span>
      </div>
      <ol className="mt-3 flex flex-col gap-0.5">
        {rows.map((r, i) => (
          <li key={r.id} className={cn("flex items-center gap-3 rounded-xl px-2 py-2", r.you && "bg-accent-soft/50")}>
            <span className="w-4 text-center text-[12.5px] font-semibold tabular-nums text-fg-subtle">{i + 1}</span>
            <Person id={r.id} size={28} />
            <span className={cn("min-w-0 flex-1 truncate text-[13.5px]", r.you ? "font-semibold text-fg" : "font-medium text-fg")}>{r.you ? "You" : people[r.id].name}</span>
            <span className="text-[13px] font-semibold tabular-nums text-fg">{r.solved}</span>
            <span className="w-12 text-right text-[12px] tabular-nums text-fg-subtle">{r.penalty}m</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
