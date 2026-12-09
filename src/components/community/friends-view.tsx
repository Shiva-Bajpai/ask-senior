"use client";

import { ArrowRight01Icon, Cancel01Icon, Fire02Icon, Search01Icon, Sword01Icon, Tick02Icon, UserAdd01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { currentUser } from "@/lib/user";
import { Icon } from "../ui";
import { EmptyState } from "../empty-art";
import { RoomArt } from "./art";
import { FEED, FRIENDS, people, REQUESTS, ROOMS, SUGGESTED, type Friend } from "./data";
import { CommunityHeader, ghostBtn, LiveDot, Person, primaryBtn, Rail, Segmented, Stack } from "./shared";

type Tab = "friends" | "requests" | "suggested";

const COLS = "sm:grid-cols-[minmax(0,1fr)_72px_88px_116px]";

export function FriendsView() {
  const [tab, setTab] = useState<Tab>("friends");
  const [q, setQ] = useState("");
  const isNew = useIsNew();
  const [declined, setDeclined] = useState<string[]>([]);
  // A new learner has no friends, requests or feed yet.
  const requests = (isNew ? [] : REQUESTS).filter((r) => !declined.includes(r.id));
  const suggested = isNew ? [] : SUGGESTED;
  const feed = isNew ? [] : FEED;
  const myMinutes = isNew ? 0 : 360;
  const [accepted, setAccepted] = useState<string[]>([]);
  const [added, setAdded] = useState<string[]>([]);
  const [challenged, setChallenged] = useState<string[]>([]);
  const [adding, setAdding] = useState(false);
  const [handle, setHandle] = useState("");
  const [sent, setSent] = useState<string | null>(null);

  const friends: Friend[] = useMemo(
    () => [...accepted.map((id) => ({ id, presence: "offline" as const, last: "Just added", streak: 0, minutes: 0, solved: 0 })), ...(isNew ? [] : FRIENDS)],
    [accepted, isNew],
  );
  const shown = friends.filter((f) => {
    const p = people[f.id];
    return !q.trim() || `${p.name} ${p.handle}`.toLowerCase().includes(q.trim().toLowerCase());
  });
  const studying = friends.filter((f) => f.presence === "studying");
  const room = ROOMS.find((r) => r.id === "night-owls")!;

  const board = useMemo(
    () => [...friends.map((f) => ({ id: f.id, minutes: f.minutes })), { id: "you", minutes: myMinutes }].sort((a, b) => b.minutes - a.minutes),
    [friends, myMinutes],
  );
  const myIdx = board.findIndex((b) => b.id === "you");
  const ahead = myIdx > 0 ? board[myIdx - 1] : null;

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

  const sendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    const h = handle.trim().replace(/^@/, "");
    if (!h) return;
    setSent(h);
    setHandle("");
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <CommunityHeader
        active="friends"
        title="Friends"
        description="See who is studying right now, how the week is going, and challenge someone when you want a little pressure."
        action={
          <button type="button" aria-expanded={adding} onClick={() => setAdding((a) => !a)} className={primaryBtn}>
            <Icon icon={UserAdd01Icon} size={15} strokeWidth={2} /> Add friend
          </button>
        }
      />

      {adding && (
        <form onSubmit={sendInvite} className="mt-5 flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-panel p-3">
          <label className="relative block min-w-[220px] flex-1">
            <span className="sr-only">Username</span>
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[14px] text-fg-subtle">@</span>
            <input
              autoFocus
              value={handle}
              onChange={(e) => {
                setHandle(e.target.value);
                setSent(null);
              }}
              placeholder="username"
              className="h-10 w-full rounded-xl border border-line bg-canvas pl-7 pr-3 text-[14px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
            />
          </label>
          <button type="submit" disabled={!handle.trim()} className="h-10 rounded-xl btn-primary px-4 text-[13.5px] font-semibold disabled:cursor-not-allowed">
            Send request
          </button>
          <button type="button" onClick={() => setAdding(false)} aria-label="Close" className="grid size-10 place-items-center rounded-xl text-fg-subtle hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={16} />
          </button>
          <p aria-live="polite" className={cn("basis-full px-1 text-[12.5px] text-success", !sent && "sr-only")}>
            {sent ? `Request sent to @${sent}.` : ""}
          </p>
        </form>
      )}

      {studying.length > 0 && (
        <section aria-label="Friends studying now" className="mt-5 flex flex-col gap-4 rounded-2xl border border-line bg-panel p-4 sm:flex-row sm:items-center sm:p-5">
          <RoomArt art={room.art} size={48} />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-success">
              <LiveDot /> Studying now
            </p>
            <p className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-fg">
              {studying.map((f) => people[f.id].name.split(" ")[0]).join(" and ")} {studying.length > 1 ? "are" : "is"} in {room.name}
            </p>
            <p className="mt-0.5 text-[13px] text-fg-muted">{room.topic} · {room.online} in the room</p>
          </div>
          <div className="flex items-center gap-4">
            <Stack ids={studying.map((f) => f.id)} size={30} />
            <Link href={`/community/rooms/${room.id}`} className="inline-flex h-9 items-center gap-2 rounded-xl px-4 text-[13.5px] font-semibold transition-[background-color,transform] active:scale-[0.98] btn-primary">
              Join them <Icon icon={ArrowRight01Icon} size={15} />
            </Link>
          </div>
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Segmented
              label="Friend lists"
              value={tab}
              onChange={setTab}
              options={[
                { id: "friends", label: "Friends", count: friends.length },
                { id: "requests", label: "Requests", count: requests.length },
                { id: "suggested", label: "Suggested", count: suggested.length },
              ]}
            />
            {tab === "friends" && (
              <label className="relative block sm:w-[220px]">
                <span className="sr-only">Search friends</span>
                <Icon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search friends"
                  className="h-9 w-full rounded-xl border border-line bg-panel pl-9 pr-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
                />
              </label>
            )}
          </div>

          {tab === "friends" && (
            <section aria-label="Your friends" className="mt-3 overflow-hidden rounded-2xl border border-line bg-panel">
              <div className={cn("hidden items-center gap-3 border-b border-line bg-subtle/50 px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.05em] text-fg-subtle sm:grid", COLS)}>
                <span>Friend</span>
                <span>Streak</span>
                <span>This week</span>
                <span className="sr-only">Action</span>
              </div>
              {shown.length === 0 ? (
                friends.length === 0 ? (
                  <EmptyState
                    art="friends"
                    title="No friends yet"
                    message="Invite someone by username to see when they study, compare your weeks and challenge each other."
                    action={<button type="button" onClick={() => setAdding(true)} className={primaryBtn}><Icon icon={UserAdd01Icon} size={15} strokeWidth={2} /> Add friend</button>}
                  />
                ) : (
                  <p className="px-4 py-10 text-center text-[13.5px] text-fg-muted">No friends match “{q}”.</p>
                )
              ) : (
                <ul className="divide-y divide-line">
                  {shown.map((f) => (
                    <FriendRow key={f.id} f={f} challenged={challenged.includes(f.id)} onChallenge={() => toggle(challenged, setChallenged, f.id)} />
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "requests" && (
            <section aria-label="Friend requests" className="mt-3 overflow-hidden rounded-2xl border border-line bg-panel">
              {requests.length === 0 ? (
                <EmptyState art="friends" size={96} title="No pending requests" message="When someone adds you, their request shows up here." />
              ) : (
                <ul className="divide-y divide-line">
                  {requests.map((r) => (
                    <li key={r.id} className="flex items-center gap-3 px-4 py-3.5">
                      <Person id={r.id} size={40} />
                      <Who id={r.id} sub={`${r.via} · ${r.mutual} mutual friends`} />
                      <button type="button" onClick={() => setDeclined((x) => [...x, r.id])} className={ghostBtn}>
                        Decline
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAccepted((a) => [r.id, ...a]);
                          setDeclined((x) => [...x, r.id]);
                        }}
                        className="inline-flex h-8 items-center rounded-lg btn-primary px-3.5 text-[12.5px] font-semibold"
                      >
                        Accept
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {tab === "suggested" && (
            <section aria-label="Suggested friends" className="mt-3 overflow-hidden rounded-2xl border border-line bg-panel">
              {suggested.length === 0 && <EmptyState art="friends" size={96} title="No suggestions yet" message="People you may know show up once you join a study room." />}
              <ul className="divide-y divide-line">
                {suggested.map((s) => {
                  const on = added.includes(s.id);
                  return (
                    <li key={s.id} className="flex items-center gap-3 px-4 py-3.5">
                      <Person id={s.id} size={40} />
                      <Who id={s.id} sub={`${s.via} · ${s.mutual} mutual friends`} />
                      <button type="button" aria-pressed={on} onClick={() => toggle(added, setAdded, s.id)} className={cn(ghostBtn, on && "bg-subtle")}>
                        {on ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : <Icon icon={UserAdd01Icon} size={13} />}
                        {on ? "Requested" : "Add"}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4" aria-label="Friend activity">
          <Rail title="Study time this week" action={<span className="text-[12px] text-fg-subtle">Resets Monday</span>}>
            <div className="mb-4 flex items-baseline gap-2">
              <span className="text-[28px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-fg">#{myIdx + 1}</span>
              <span className="text-[12.5px] leading-snug text-fg-subtle">
                {isNew ? "Study with Sen or in a room to get on the board" : ahead ? `${fmt(ahead.minutes - myMinutes)} behind ${people[ahead.id].name.split(" ")[0]}` : "You are leading your friends"}
              </span>
            </div>
            <ol className="flex flex-col gap-3">
              {board.slice(0, 5).map((b, i) => {
                const me = b.id === "you";
                const top = board[0].minutes || 1;
                return (
                  <li key={b.id} className={cn("flex items-center gap-2.5 text-[13.5px]", me && "-mx-2 rounded-xl bg-accent-soft/50 px-2 py-1.5")}>
                    <span className="w-3 text-center text-[12px] font-semibold tabular-nums text-fg-subtle">{i + 1}</span>
                    <Person id={b.id} size={26} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className={cn("truncate", me ? "font-semibold text-fg" : "text-fg-muted")}>{me ? `${currentUser.name.split(" ")[0]} (you)` : people[b.id].name.split(" ")[0]}</span>
                        <span className="text-[12.5px] tabular-nums text-fg-subtle">{fmt(b.minutes)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                        <div className={cn("h-full rounded-full", me ? "bg-accent" : "bg-line-strong")} style={{ width: `${Math.max(4, (b.minutes / top) * 100)}%` }} />
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </Rail>

          <Rail title="Recent activity">
            {feed.length === 0 && <EmptyState art="activity" size={96} className="px-0 py-3" title="Nothing yet" message="When friends solve problems or hit streaks, it shows up here." />}
            <ul className="flex flex-col gap-3.5">
              {feed.map((a) => (
                <li key={a.id + a.text} className="flex items-start gap-2.5">
                  <Person id={a.id} size={28} />
                  <p className="min-w-0 flex-1 text-[13px] leading-snug text-fg-muted">
                    <span className="font-medium text-fg">{people[a.id].name.split(" ")[0]}</span> {a.text}
                  </p>
                  <span className="shrink-0 text-[12px] tabular-nums text-fg-subtle">{a.when}</span>
                </li>
              ))}
            </ul>
          </Rail>
        </aside>
      </div>
    </div>
  );
}

function fmt(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h ? `${h}h ${String(m).padStart(2, "0")}m` : `${m}m`;
}

function Who({ id, sub }: { id: string; sub: string }) {
  const p = people[id];
  return (
    <div className="min-w-0 flex-1">
      <p className="truncate text-[14px] font-medium text-fg">{p.name}</p>
      <p className="truncate text-[12.5px] text-fg-subtle">{sub}</p>
    </div>
  );
}

function FriendRow({ f, challenged, onChallenge }: { f: Friend; challenged: boolean; onChallenge: () => void }) {
  const p = people[f.id];
  const live = f.presence === "studying";
  return (
    <li className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-subtle/40", COLS)}>
      <div className="flex min-w-0 items-center gap-3">
        <Person id={f.id} size={40} presence={f.presence} />
        <div className="min-w-0">
          <p className="truncate text-[14px] font-medium text-fg">
            {p.name} <span className="hidden font-normal text-fg-subtle md:inline">@{p.handle}</span>
          </p>
          <p className={cn("flex items-center gap-1.5 truncate text-[12.5px]", live ? "text-success" : "text-fg-subtle")}>
            <span className="truncate">{live ? f.where : f.last}</span>
          </p>
        </div>
      </div>

      <span className="hidden items-center gap-1.5 text-[13.5px] tabular-nums text-fg-muted sm:inline-flex" title="Day streak">
        <Icon icon={Fire02Icon} size={15} className={f.streak ? "text-streak" : "text-fg-subtle"} />
        {f.streak}
      </span>
      <span className="hidden text-[13.5px] tabular-nums text-fg-muted sm:block">{f.minutes ? fmt(f.minutes) : "–"}</span>

      <div className="flex justify-end">
        {live ? (
          <Link href={"/community/rooms/night-owls"} className="inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[12.5px] font-semibold transition-colors btn-primary">
            Join <span className="hidden sm:inline">room</span>
          </Link>
        ) : (
          <button type="button" aria-pressed={challenged} onClick={onChallenge} className={cn(ghostBtn, challenged && "border-accent bg-accent-soft text-accent-fg hover:bg-accent-soft")}>
            {challenged ? <Icon icon={Tick02Icon} size={12} strokeWidth={3} /> : <Icon icon={Sword01Icon} size={13} />}
            <span className="hidden sm:inline">{challenged ? "Challenged" : "Challenge"}</span>
          </button>
        )}
      </div>
    </li>
  );
}
