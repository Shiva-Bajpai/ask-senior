"use client";

import { Cancel01Icon, Globe02Icon, Link01Icon, LockIcon, RefreshIcon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { roomsStore } from "@/lib/community/rooms-store";
import { Icon } from "../ui";
import { codeOf, FRIENDS, inviteLink, people, type Room } from "./data";
import { Person } from "./shared";

/** Shared dialog shell for the room screens: scrim, Escape to close, focus stays inside the panel. */
export function RoomDialog({ title, subtitle, onClose, children, wide = false }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; wide?: boolean }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[55] grid place-items-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim" />
      <div role="dialog" aria-modal="true" aria-label={title} className={cn("relative max-h-full w-full animate-pop overflow-y-auto rounded-3xl border border-line bg-elevated p-6 shadow-pop", wide ? "max-w-[560px]" : "max-w-[480px]")}>
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-fg">{title}</h2>
            {subtitle && <p className="mt-1 text-[13.5px] text-fg-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

const WHO: Record<Room["visibility"], string> = {
  Public: "Anyone in your college can find this room in Study rooms and join. Share the link to bring people in directly.",
  Friends: "Only your friends can join. Invite them below, or share the link with a friend.",
  "Invite only": "Only people with this link can join. It will not show up in Study rooms for anyone else.",
};

export function InviteDialog({ room, onClose }: { room: Room; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const link = inviteLink(room, typeof window === "undefined" ? "" : window.location.origin);
  const invited = room.invited ?? [];
  const inRoom = new Set(room.members);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(link);
    } catch {
      /* the link stays selectable in the field below */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };
  const toggleInvite = (id: string) => roomsStore.update(room.id, { invited: invited.includes(id) ? invited.filter((x) => x !== id) : [...invited, id] });

  const linkBlock = (
    <section aria-label="Invite link" className="mt-5">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Invite link</p>
      <div className="flex items-center gap-2 rounded-xl border border-line bg-panel py-1.5 pl-3 pr-1.5 focus-within:border-accent">
        <Icon icon={Link01Icon} size={15} className="shrink-0 text-fg-subtle" />
        <input readOnly value={link} aria-label="Invite link" onFocus={(e) => e.currentTarget.select()} className="h-8 min-w-0 flex-1 bg-transparent text-[13px] text-fg-muted outline-none" />
        <button type="button" onClick={copy} className="btn-primary inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold active:scale-[0.97]">
          {copied && <Icon icon={Tick02Icon} size={13} strokeWidth={3} />}
          {copied ? "Copied" : "Copy link"}
        </button>
      </div>
      <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle" aria-live="polite">{WHO[room.visibility]}</p>
      {room.visibility === "Invite only" && (
        <button type="button" onClick={() => roomsStore.newInviteCode(room.id)} className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
          <Icon icon={RefreshIcon} size={13} /> Make a new link
          <span className="text-fg-subtle">· the old one stops working</span>
        </button>
      )}
    </section>
  );

  const friendsBlock = (
    <section aria-label="Invite friends" className="mt-6">
      <div className="mb-2 flex items-baseline justify-between">
        <p className="text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Invite friends</p>
        <span className="text-[12px] tabular-nums text-fg-subtle">{invited.length} invited</span>
      </div>
      <ul className="flex flex-col gap-0.5">
        {FRIENDS.map((f) => {
          const there = inRoom.has(f.id);
          const sent = invited.includes(f.id);
          return (
            <li key={f.id} className="flex items-center gap-3 rounded-xl px-2 py-2">
              <Person id={f.id} size={34} presence={f.presence} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-fg">{people[f.id].name}</p>
                <p className="truncate text-[12px] text-fg-subtle">{f.presence === "studying" ? (f.where ?? "Studying now") : f.presence === "online" ? "Online" : `Last seen ${f.last}`}</p>
              </div>
              {there ? (
                <span className="text-[12.5px] font-medium text-success">In the room</span>
              ) : (
                <button
                  type="button"
                  aria-pressed={sent}
                  onClick={() => toggleInvite(f.id)}
                  className={cn("inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-3 text-[12.5px] font-medium transition-colors", sent ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:border-line-strong hover:bg-hover hover:text-fg")}
                >
                  {sent && <Icon icon={Tick02Icon} size={12} strokeWidth={3} />}
                  {sent ? "Invited" : "Invite"}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );

  return (
    <RoomDialog title={`Invite to ${room.name}`} subtitle="Bring people in. You can change who can join in room settings." onClose={onClose}>
      {room.visibility === "Friends" ? (
        <>
          {friendsBlock}
          {linkBlock}
        </>
      ) : (
        <>
          {linkBlock}
          {friendsBlock}
        </>
      )}
      <div className="mt-6 flex items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-[12.5px] text-fg-subtle">
          <Icon icon={room.visibility === "Public" ? Globe02Icon : room.visibility === "Friends" ? UserGroupIcon : LockIcon} size={14} className="shrink-0" />
          <span className="truncate">{room.visibility} · <span className="tabular-nums">{invited.length}</span> invited</span>
        </p>
        <button type="button" onClick={onClose} className="btn-primary h-10 shrink-0 rounded-xl px-6 text-[14px] font-semibold active:scale-[0.98]">Done</button>
      </div>
    </RoomDialog>
  );
}

/** What someone sees before they are in the room: a preview with the right way in for how the room is shared. */
export function JoinPreview({ room, open, full, onJoin }: { room: Room; open: boolean; full: boolean; onJoin: (code?: string) => void }) {
  const [code, setCode] = useState("");
  const [wrong, setWrong] = useState(false);
  const host = people[room.host];
  const reason = room.visibility === "Friends" ? "This room is for the host's friends." : "This room is invite only.";

  return (
    <div className="mx-auto grid w-full max-w-[520px] px-4 py-12 sm:px-6">
      <div className="rounded-3xl border border-line bg-panel p-6 text-center sm:p-8">
        <span className="mx-auto grid size-12 place-items-center rounded-2xl border border-line bg-subtle text-fg-muted">
          <Icon icon={open ? UserGroupIcon : LockIcon} size={20} />
        </span>
        <h1 className="mt-4 text-[24px] font-semibold tracking-[-0.03em] text-fg">{room.name}</h1>
        <p className="mt-1 text-[14px] text-fg-muted">{room.topic} · hosted by {host.name}</p>
        <p className="mt-1 text-[13px] text-fg-subtle">{room.focus} · {room.members.length} {room.members.length === 1 ? "person" : "people"} · up to {room.capacity}</p>

        {open ? (
          <>
            <button type="button" disabled={full} onClick={() => onJoin()} className="btn-primary mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl text-[14.5px] font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40">
              {full ? "Room is full" : "Join room"}
            </button>
            <p className="mt-2 text-[12.5px] text-fg-subtle">{room.status === "scheduled" ? `Starts ${room.starts ?? "soon"}. You can wait inside.` : "You will land in the live session."}</p>
          </>
        ) : (
          <form
            className="mt-6 text-left"
            onSubmit={(e) => {
              e.preventDefault();
              if (code.trim().toUpperCase() === codeOf(room)) onJoin(code.trim());
              else setWrong(true);
            }}
          >
            <p className="text-[13.5px] text-fg-muted">{reason} Open the link the host sent you, or enter the code from it.</p>
            <label className="mt-3 block">
              <span className="sr-only">Invite code</span>
              <input
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setWrong(false);
                }}
                maxLength={12}
                placeholder="Invite code"
                aria-invalid={wrong}
                className="h-10 w-full rounded-xl border border-line bg-panel px-3 text-[14px] uppercase tracking-[0.08em] text-fg placeholder:normal-case placeholder:tracking-normal placeholder:text-fg-subtle focus:border-accent focus:outline-none aria-[invalid=true]:border-danger"
              />
            </label>
            {wrong && <p className="mt-1.5 text-[12.5px] text-danger" role="alert">That code does not match. Ask the host for the link again.</p>}
            <button type="submit" disabled={!code.trim()} className="btn-primary mt-3 inline-flex h-11 w-full items-center justify-center rounded-xl text-[14.5px] font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40">Join with code</button>
          </form>
        )}
      </div>
    </div>
  );
}
