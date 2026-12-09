"use client";

import type { ReactNode } from "react";
import { Tick02Icon } from "@hugeicons/core-free-icons";
import { roomsStore } from "@/lib/community/rooms-store";
import { Choice, Toggle } from "../settings/controls";
import { Icon } from "../ui";
import { RHYTHMS, people, settingsOf, type Control, type Room, type Visibility } from "./data";
import { RoomDialog } from "./room-access";
import { Person } from "./shared";

const CONTROL: { id: Control; label: string }[] = [
  { id: "host", label: "Only me" },
  { id: "admins", label: "Me and admins" },
  { id: "everyone", label: "Everyone" },
];

function Block({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-6">
      <h3 className="text-[14px] font-semibold tracking-[-0.01em] text-fg">{title}</h3>
      {hint && <p className="mt-0.5 text-[12.5px] leading-relaxed text-fg-subtle">{hint}</p>}
      <div className="mt-2.5">{children}</div>
    </section>
  );
}

/** Host-only settings: how the timer runs, who controls it, who adds resources, who the admins are, and who can join. */
export function SettingsDialog({ room, onClose }: { room: Room; onClose: () => void }) {
  const s = settingsOf(room);
  const set = (patch: Partial<typeof s>) => roomsStore.update(room.id, { settings: { ...room.settings, ...patch } });
  const admins = room.admins ?? [];
  const people_ = [...new Set([...room.members, ...(room.invited ?? [])])].filter((id) => id !== room.host);
  const preset = RHYTHMS.find((r) => r.focusMin === s.focusMin && r.breakMin === s.breakMin)?.id ?? "custom";

  const setRhythm = (id: string) => {
    const r = RHYTHMS.find((x) => x.id === id);
    if (r) set({ focusMin: r.focusMin, breakMin: r.breakMin, longBreakMin: r.longBreakMin });
  };
  const toggleAdmin = (id: string, on: boolean) => roomsStore.update(room.id, { admins: on ? [...admins, id] : admins.filter((x) => x !== id) });

  return (
    <RoomDialog title="Room settings" subtitle="Only you, the host, can change these." onClose={onClose} wide>
      <Block title="Timer rhythm" hint="How long a focus block and a break last. A change applies from the next block.">
        <div role="radiogroup" aria-label="Timer rhythm" className="grid gap-2 sm:grid-cols-3">
          {RHYTHMS.map((r) => (
            <button
              key={r.id}
              type="button"
              role="radio"
              aria-checked={preset === r.id}
              onClick={() => setRhythm(r.id)}
              className={`rounded-xl border px-3 py-2.5 text-left transition-colors ${preset === r.id ? "border-accent bg-accent-soft/60" : "border-line hover:border-line-strong"}`}
            >
              <span className="block text-[13.5px] font-medium text-fg">{r.label}</span>
              <span className="block text-[12px] text-fg-muted">{r.sub}</span>
            </button>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px] text-fg-muted">
          <label className="flex items-center gap-2">
            Blocks before the long break
            <Choice label="Blocks before the long break" value={s.rounds} onChange={(rounds) => set({ rounds })} options={[2, 3, 4, 6].map((n) => ({ id: n, label: String(n) }))} />
          </label>
          <label className="flex items-center gap-2">
            Long break
            <Choice label="Long break length" value={s.longBreakMin} onChange={(longBreakMin) => set({ longBreakMin })} options={[15, 20, 30].map((n) => ({ id: n, label: `${n} min` }))} />
          </label>
        </div>
      </Block>

      <Block title="Who controls the timer" hint="Start, pause, skip a break or add time. Everyone else sees the same clock.">
        <Choice label="Who controls the timer" value={s.timerControl} onChange={(timerControl) => set({ timerControl })} options={CONTROL} />
      </Block>

      <Block title="Who can add resources" hint="Links, notes and problem sets in the Resources tab. You and admins can always remove them.">
        <Choice label="Who can add resources" value={s.resourceControl} onChange={(resourceControl) => set({ resourceControl })} options={CONTROL} />
      </Block>

      <Block title="Admins" hint="Admins can use anything you gave admins above, and invite people. They cannot change these settings or delete the room.">
        {people_.length === 0 ? (
          <p className="rounded-xl bg-subtle px-3.5 py-3 text-[13px] text-fg-muted">No one else is here yet. Invite friends first, then pick your admins.</p>
        ) : (
          <ul className="flex flex-col gap-0.5">
            {people_.map((id) => {
              const joined = room.members.includes(id);
              return (
                <li key={id} className="flex items-center gap-3 rounded-xl px-2 py-2">
                  <Person id={id} size={32} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-medium text-fg">{people[id].name}</p>
                    <p className="text-[12px] text-fg-subtle">{joined ? "In the room" : "Invited, has not joined yet"}</p>
                  </div>
                  <span className="text-[12.5px] text-fg-muted">Admin</span>
                  <Toggle checked={admins.includes(id)} onChange={(on) => toggleAdmin(id, on)} label={`Make ${people[id].name} an admin`} />
                </li>
              );
            })}
          </ul>
        )}
      </Block>

      <Block title="Who can join">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-[13px] text-fg-muted">
          <Choice<Visibility> label="Who can join" value={room.visibility} onChange={(visibility) => roomsStore.update(room.id, { visibility })} options={[{ id: "Public", label: "Public" }, { id: "Friends", label: "Friends" }, { id: "Invite only", label: "Invite only" }]} />
          <label className="flex items-center gap-2">
            Seats
            <Choice label="Capacity" value={room.capacity} onChange={(capacity) => roomsStore.update(room.id, { capacity })} options={[5, 10, 20].map((n) => ({ id: n, label: String(n) }))} />
          </label>
        </div>
      </Block>

      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-[12.5px] text-fg-subtle">
          <Icon icon={Tick02Icon} size={14} strokeWidth={2.6} className="shrink-0 text-success" />
          <span className="truncate">Changes save as you make them</span>
        </p>
        <button type="button" onClick={onClose} className="btn-primary shrink-0 h-10 rounded-xl px-6 text-[14px] font-semibold active:scale-[0.98]">Done</button>
      </div>
    </RoomDialog>
  );
}
