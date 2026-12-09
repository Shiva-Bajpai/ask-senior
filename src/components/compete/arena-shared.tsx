"use client";

import { CheckmarkBadge01Icon, Clock01Icon, Cancel01Icon, School01Icon } from "@hugeicons/core-free-icons";
import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { arenaStore, type AppStatus } from "@/lib/compete/arena-store";
import { fmtClock, fmtDay, HOST_LOGOS, type ArenaEvent } from "@/lib/compete/arena-data";
import { profile } from "../profile/data";
import { RoomDialog } from "../community/room-access";
import { Icon } from "../ui";
import { currentUser } from "@/lib/user";

/** The host's logo as an image. Falls back to a plain tile with a building icon if there is no logo yet. */
export function HostTile({ name, size = 44 }: { name: string; size?: number }) {
  const src = HOST_LOGOS[name];
  if (!src) {
    return (
      <span aria-hidden="true" style={{ width: size, height: size }} className="grid shrink-0 place-items-center rounded-xl border border-line bg-subtle text-fg-subtle">
        <Icon icon={School01Icon} size={size * 0.5} />
      </span>
    );
  }
  return <Image src={src} alt="" width={size} height={size} unoptimized className="shrink-0 rounded-xl" style={{ width: size, height: size, borderRadius: size * 0.24 }} />;
}

const CHIP: Record<AppStatus, { label: string; cls: string; icon: typeof Clock01Icon }> = {
  pending: { label: "Waiting for approval", cls: "bg-streak/15 text-streak", icon: Clock01Icon },
  approved: { label: "You're in", cls: "bg-success/12 text-success", icon: CheckmarkBadge01Icon },
  declined: { label: "Not this time", cls: "bg-danger/12 text-danger", icon: Cancel01Icon },
};

export function StatusChip({ status }: { status: AppStatus }) {
  const c = CHIP[status];
  return (
    <span className={cn("inline-flex h-6 shrink-0 items-center gap-1 rounded-full pl-1.5 pr-2.5 text-[11.5px] font-semibold", c.cls)}>
      <Icon icon={c.icon} size={14} /> {c.label}
    </span>
  );
}

const PROGRAMS = ["B.Tech", "BCA", "MCA", "B.Sc", "Other"];
const YEARS = ["1st", "2nd", "3rd", "4th"];

/** Apply to an event. The organisers review it, and the result shows up on the event page. */
export function ApplyDialog({ event, today, onClose }: { event: ArenaEvent; today: Date; onClose: () => void }) {
  const [program, setProgram] = useState(PROGRAMS[0]);
  const [year, setYear] = useState(YEARS[1]);
  const [rollNo, setRollNo] = useState("");
  const valid = rollNo.trim().length >= 3;

  return (
    <RoomDialog title={`Apply to ${event.title}`} subtitle={`${event.host} · ${fmtDay(event, today)}, ${fmtClock(new Date(today.getFullYear(), today.getMonth(), today.getDate() + event.day, event.h, event.m))}`} onClose={onClose}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!valid) return;
          arenaStore.apply(event.id, { program, year, rollNo: rollNo.trim() });
          onClose();
        }}
      >
        <p className="mt-5 rounded-xl bg-subtle px-3.5 py-3 text-[13px] leading-relaxed text-fg-muted">
          Applying as <span className="font-medium text-fg">{currentUser.name}</span> from <span className="font-medium text-fg">{profile.college}</span>. The organisers check every application and you will see their answer on the event page.
        </p>

        <p className="mb-2 mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Program</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Program">
          {PROGRAMS.map((p) => (
            <button key={p} type="button" role="radio" aria-checked={program === p} onClick={() => setProgram(p)} className={cn("h-8 rounded-lg border px-3 text-[13px] font-medium transition-colors", program === p ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:border-line-strong hover:text-fg")}>{p}</button>
          ))}
        </div>

        <p className="mb-2 mt-5 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Year</p>
        <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Year">
          {YEARS.map((y) => (
            <button key={y} type="button" role="radio" aria-checked={year === y} onClick={() => setYear(y)} className={cn("h-8 rounded-lg border px-3 text-[13px] font-medium transition-colors", year === y ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:border-line-strong hover:text-fg")}>{y}</button>
          ))}
        </div>

        <label className="mt-5 block">
          <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">College ID or roll number</span>
          <input value={rollNo} onChange={(e) => setRollNo(e.target.value)} maxLength={24} placeholder="As printed on your ID card" className="h-10 w-full rounded-xl border border-line bg-panel px-3 text-[14px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
        </label>

        <div className="mt-6 flex gap-2">
          <button type="button" onClick={onClose} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Cancel</button>
          <button type="submit" disabled={!valid} className="btn-primary h-10 flex-1 rounded-xl text-[14px] font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40">Send application</button>
        </div>
      </form>
    </RoomDialog>
  );
}

/** Final standings: rank, who, program, solved and penalty. Your row, if you played, is highlighted. */
export function StandingsTable({ rows, problems, you }: { rows: NonNullable<ArenaEvent["standings"]>; problems: number; you?: string }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[460px] border-separate border-spacing-y-1 text-left">
        <thead>
          <tr className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
            <th className="w-12 px-3 py-1.5 font-semibold">Rank</th>
            <th className="px-3 py-1.5 font-semibold">Participant</th>
            <th className="px-3 py-1.5 font-semibold">Program</th>
            <th className="px-3 py-1.5 font-semibold">Solved</th>
            <th className="px-3 py-1.5 text-right font-semibold">Penalty</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const mine = r.name === you;
            return (
              <tr key={r.name} className={cn("text-[13.5px]", mine ? "bg-accent-soft/60" : "bg-subtle/60")}>
                <td className="rounded-l-xl px-3 py-2.5 font-semibold tabular-nums text-fg">{String(i + 1).padStart(2, "0")}</td>
                <td className="px-3 py-2.5 font-medium text-fg">{mine ? "You" : r.name}</td>
                <td className="px-3 py-2.5 text-fg-muted">{r.program}</td>
                <td className="px-3 py-2.5 tabular-nums text-fg-muted">{r.solved} / {problems}</td>
                <td className="rounded-r-xl px-3 py-2.5 text-right tabular-nums text-fg-muted">{r.penalty} min</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
