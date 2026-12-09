"use client";

import { Add01Icon, ArrowDown01Icon, Delete02Icon, ArrowRight01Icon, Cancel01Icon, Clock01Icon, Globe02Icon, LockIcon, Search01Icon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { Icon, menuItem, popoverPanel } from "../ui";
import { EmptyState } from "../empty-art";
import { RoomArt, TRACK_ART } from "./art";
import { RoomDialog } from "./room-access";
import { DEFAULT_SETTINGS as DEFAULT } from "./data";
import { findByInvite, roomsStore, useJoined, useRooms } from "@/lib/community/rooms-store";
import { people, RHYTHMS, roomStats, TRACKS, rhythmLabel, type Room, type Visibility } from "./data";
import { CommunityHeader, ghostBtn, LiveDot, Person, primaryBtn, Rail, Segmented, Stack } from "./shared";

type Filter = "all" | "live" | "scheduled" | "mine";

export function RoomsView() {
  const isNew = useIsNew();
  const all = useRooms();
  // A new learner has joined nothing and owns no rooms. Public rooms from others stay open to join.
  const rooms = useMemo(() => all.map((r) => (isNew && r.host !== "you" ? { ...r, mine: false } : r)), [all, isNew]);
  const joined = useJoined();
  const setJoined = roomsStore.setJoined;
  const [reminded, setReminded] = useState<string[]>([]);
  const [filter, setFilter] = useState<Filter>("all");
  const [track, setTrack] = useState<string | null>(null);
  const [q, setQ] = useState("");
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Room | null>(null);
  const router = useRouter();

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return rooms.filter((r) => {
      if (filter === "live" && r.status !== "live") return false;
      if (filter === "scheduled" && r.status !== "scheduled") return false;
      if (filter === "mine" && !r.mine && !joined.includes(r.id)) return false;
      if (track && r.track !== track) return false;
      return !needle || `${r.name} ${r.topic} ${r.track}`.toLowerCase().includes(needle);
    });
  }, [rooms, filter, track, q, joined]);

  const filtering = filter !== "all" || !!track || !!q.trim();
  const hero = rooms.find((r) => joined.includes(r.id) && r.status === "live") ?? [...rooms].filter((r) => r.status === "live").sort((a, b) => b.online - a.online)[0];
  const rest = !filtering && hero ? shown.filter((r) => r.id !== hero.id) : shown;
  const groups = (
    filtering
      ? [{ title: "Results", hint: "", rooms: rest }]
      : [
          { title: "Live now", hint: "Drop in, no setup needed", rooms: rest.filter((r) => r.status === "live") },
          { title: "Scheduled", hint: "Set a reminder and we'll nudge you", rooms: rest.filter((r) => r.status === "scheduled") },
        ]
  ).filter((g) => g.rooms.length);

  const toggle = (list: string[], set: (v: string[]) => void, id: string) => set(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  const liveCount = rooms.filter((r) => r.status === "live").length;
  const upcoming = rooms.filter((r) => r.status === "scheduled" && (joined.includes(r.id) || reminded.includes(r.id) || r.mine));

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <CommunityHeader
        active="rooms"
        title="Study rooms"
        description="Shared focus sessions built around a chapter, a contest or an exam. Join one that is live, or schedule your own."
        action={
          <button type="button" onClick={() => setCreating(true)} className={primaryBtn}>
            <Icon icon={Add01Icon} size={15} strokeWidth={2.2} /> Create room
          </button>
        }
      />

      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="min-w-0">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Segmented
              label="Filter rooms"
              value={filter}
              onChange={setFilter}
              options={[
                { id: "all", label: "All" },
                { id: "live", label: "Live", count: liveCount },
                { id: "scheduled", label: "Scheduled" },
                { id: "mine", label: "Mine" },
              ]}
            />
            <div className="flex items-center gap-2">
              <TrackMenu value={track} onChange={setTrack} />
            <label className="relative block flex-1 sm:w-[220px] sm:flex-none">
              <span className="sr-only">Search rooms</span>
              <Icon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search rooms or topics"
                className="h-9 w-full rounded-xl border border-line bg-panel pl-9 pr-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
              />
            </label>
            </div>
          </div>

          {hero && !filtering && <Hero room={hero} joined={joined.includes(hero.id)} onJoin={() => toggle(joined, setJoined, hero.id)} />}

          {shown.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-dashed border-line-strong px-6 py-12 text-center">
              <p className="text-[14.5px] font-medium text-fg">No rooms match</p>
              <p className="mx-auto mt-1 max-w-[40ch] text-[13px] text-fg-muted">Try another filter, or start the room you were looking for.</p>
              <button type="button" onClick={() => setCreating(true)} className={cn(ghostBtn, "mt-4")}>Create a room</button>
            </div>
          ) : (
            groups.map((g) => (
              <section key={g.title} aria-label={g.title} className="mt-7 first:mt-5">
                <div className="mb-3 flex items-baseline gap-2">
                  <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{g.title}</h2>
                  <span className="text-[12.5px] tabular-nums text-fg-subtle">{g.rooms.length}</span>
                  {g.hint && <span className="ml-1 hidden text-[12.5px] text-fg-subtle sm:inline">{g.hint}</span>}
                </div>
                <ul className="grid gap-3 sm:grid-cols-2">
                  {g.rooms.map((r) => (
                    <RoomCard
                      key={r.id}
                      room={r}
                      joined={joined.includes(r.id)}
                      reminded={reminded.includes(r.id)}
                      onJoin={() => toggle(joined, setJoined, r.id)}
                      onRemind={() => toggle(reminded, setReminded, r.id)}
                      onDelete={r.host === "you" ? () => setDeleting(r) : undefined}
                    />
                  ))}
                </ul>
              </section>
            ))
          )}
        </div>

        <aside className="flex flex-col gap-4" aria-label="Your sessions">
          <WeekCard fresh={isNew} />

          <Rail title="Up next">
            {upcoming.length === 0 ? (
              <EmptyState art="rooms" size={96} className="px-0 py-3" title="Nothing scheduled" message="Set a reminder on a room and it will show up here." />
            ) : (
              <ul className="flex flex-col gap-3">
                {upcoming.map((r) => (
                  <li key={r.id} className="flex items-start gap-3">
                    <RoomArt art={r.art} size={36} />
                    <div className="min-w-0">
                      <p className="truncate text-[13.5px] font-medium text-fg">{r.name}</p>
                      <p className="text-[12px] text-fg-subtle">{r.starts}</p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </Rail>

          <JoinWithLink rooms={rooms} />

          <p className="px-1 text-[12px] leading-relaxed text-fg-subtle">
            Rooms are moderated by their host. Report anything that breaks the community guidelines from the room menu.
          </p>
        </aside>
      </div>

      {deleting && (
        <RoomDialog title={`Delete ${deleting.name}?`} subtitle="Everyone is removed and the invite link stops working. This cannot be undone." onClose={() => setDeleting(null)}>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setDeleting(null)} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Keep it</button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                roomsStore.remove(deleting.id);
                setDeleting(null);
              }}
              className="h-10 rounded-xl bg-danger px-4 text-[14px] font-semibold text-white active:scale-[0.98]"
            >
              Delete room
            </button>
          </div>
        </RoomDialog>
      )}

      {creating && (
        <CreateDialog
          onClose={() => setCreating(false)}
          onCreate={(room) => {
            // Saved first, so the room page can find it. The host lands inside and is asked who to invite.
            const made = roomsStore.create(room);
            setCreating(false);
            router.push(`/community/rooms/${made.id}?new=1`);
          }}
        />
      )}
    </div>
  );
}

const NO_STATS = { hours: 0, lastWeek: 0, days: roomStats.days.map((d) => ({ ...d, h: 0 })), sessions: 0, partners: 0, longest: "0m" };

function WeekCard({ fresh }: { fresh: boolean }) {
  const { hours, lastWeek, days, sessions, partners, longest } = fresh ? NO_STATS : roomStats;
  const max = Math.max(1, ...days.map((d) => d.h));
  const delta = Math.round((hours - lastWeek) * 10) / 10;
  return (
    <Rail title="Your week in rooms" action={<span className="text-[12px] text-fg-subtle">Mon to Sun</span>}>
      <div className="flex items-end justify-between gap-3">
        <div>
          <p className="text-[34px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-fg">
            {hours}<span className="ml-0.5 text-[18px] font-medium tracking-[-0.02em] text-fg-subtle">h</span>
          </p>
          <p className="mt-1.5 text-[12.5px] text-fg-subtle">{fresh ? "Join a room to start your week" : "studied together"}</p>
        </div>
        {!fresh && <span className={cn("mb-1 inline-flex h-6 items-center rounded-full px-2 text-[12px] font-semibold tabular-nums", delta >= 0 ? "bg-success/15 text-success" : "bg-danger/15 text-danger")}>
          {delta >= 0 ? "+" : ""}{delta}h vs last week
        </span>}
      </div>

      <div className="mt-5 flex h-[84px] items-end gap-1.5" role="img" aria-label={"Hours in rooms per day: " + days.map((d) => `${d.d} ${d.h}`).join(", ")}>
        {days.map((d, i) => {
          const today = i === days.length - 1;
          return (
            <div key={d.d + i} className="flex h-full flex-1 flex-col justify-end gap-1.5">
              <div
                title={`${d.h}h`}
                style={{ height: `${Math.max(8, (d.h / max) * 100)}%` }}
                className={cn("w-full rounded-md", today ? "bg-accent" : "bg-line-strong/70")}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
        {days.map((d, i) => (
          <span key={d.d + i} className={cn("flex-1 text-center text-[10.5px] font-medium", i === days.length - 1 ? "text-accent-fg" : "text-fg-subtle")}>
            {d.d === "Today" ? "Now" : d.d}
          </span>
        ))}
      </div>

      <dl className="mt-4 grid grid-cols-3 divide-x divide-line border-t border-line pt-3">
        {[
          [String(sessions), "Sessions"],
          [String(partners), "Partners"],
          [longest, "Longest"],
        ].map(([v, l], i) => (
          <div key={l} className={cn(i === 0 ? "pr-3" : "px-3")}>
            <dd className="text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{v}</dd>
            <dt className="text-[11.5px] text-fg-subtle">{l}</dt>
          </div>
        ))}
      </dl>
    </Rail>
  );
}

function TrackMenu({ value, onChange }: { value: string | null; onChange: (v: string | null) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const options: (string | null)[] = [null, ...TRACKS];
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "inline-flex h-9 items-center gap-2 rounded-xl border bg-panel px-3 text-[13.5px] font-medium transition-colors hover:border-line-strong",
          value ? "border-accent text-accent-fg" : "border-line text-fg-muted",
        )}
      >
        <span className="text-fg-subtle">Track</span>
        <span className={value ? "text-accent-fg" : "text-fg"}>{value ?? "All"}</span>
        <Icon icon={ArrowDown01Icon} size={14} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div role="listbox" aria-label="Track" className={cn(popoverPanel, "left-0 top-full mt-1.5 w-[190px]")}>
          {options.map((t) => (
            <button
              key={t ?? "all"}
              type="button"
              role="option"
              aria-selected={value === t}
              onClick={() => {
                onChange(t);
                setOpen(false);
              }}
              className={cn(menuItem, "justify-between", value === t && "bg-hover text-fg")}
            >
              {t ?? "All tracks"}
              {value === t && <Icon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Hero({ room: r, joined, onJoin }: { room: Room; joined: boolean; onJoin: () => void }) {
  const count = r.online + (joined ? 1 : 0);
  return (
    <section aria-label={`${r.name}, live now`} style={{ "--h": r.hue } as CSSProperties} className="relative mt-5 overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.3),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.22),transparent_70%)]" />
      <div className="relative flex flex-col gap-6 p-6 sm:p-7 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-[12px] font-medium">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 ring-1 ring-white/15">
              <LiveDot /> {joined ? "You are in this room" : "Happening now"}
            </span>
            <span className="rounded-full bg-white/10 px-2.5 py-1 text-white/70 ring-1 ring-white/10">{r.track}</span>
          </div>

          <div className="mt-4 flex items-center gap-4">
            <RoomArt art={r.art} size={56} />
            <div className="min-w-0">
              <h2 className="truncate text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-[34px]">{r.name}</h2>
              <p className="mt-1 text-[15px] text-white/70">{r.topic}</p>
            </div>
          </div>

          <p className="mt-4 text-[13px] text-white/50">{r.focus} · hosted by {people[r.host].name}</p>

          <div className="mt-4 flex items-center gap-3">
            <ul className="flex -space-x-1" aria-label="Members">
              {r.members.slice(0, 5).map((id) => (
                <li key={id} className="rounded-full ring-2 ring-[#0f172a]"><Person id={id} size={30} /></li>
              ))}
            </ul>
            <p className="text-[13px] text-white/60"><b className="font-semibold text-white">{count}</b> studying · {Math.max(0, r.capacity - count)} seats left</p>
          </div>
        </div>

        <Link
          href={`/community/rooms/${r.id}`}
          onClick={() => !joined && onJoin()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-6 text-[14.5px] font-semibold text-[#0a84e0] transition-[background-color,transform] hover:bg-white/90 active:scale-[0.98]"
        >
          {joined ? "Open room" : "Join room"} <Icon icon={ArrowRight01Icon} size={16} />
        </Link>
      </div>
    </section>
  );
}

function RoomCard({ room: r, joined, reminded, onJoin, onRemind, onDelete }: { room: Room; joined: boolean; reminded: boolean; onJoin: () => void; onRemind: () => void; onDelete?: () => void }) {
  const live = r.status === "live";
  const full = live && r.online >= r.capacity && !joined;
  const count = r.online + (joined && live ? 1 : 0);
  const VisIcon = r.visibility === "Public" ? Globe02Icon : r.visibility === "Friends" ? UserGroupIcon : LockIcon;
  const pct = Math.min(100, Math.round((count / r.capacity) * 100));

  return (
    <li style={{ "--h": r.hue } as CSSProperties} className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-panel transition-[border-color,box-shadow] hover:border-line-strong hover:shadow-raised">
      <div className="room-band relative h-[68px]">
        {onDelete && (
          <button type="button" onClick={onDelete} aria-label={`Delete ${r.name}`} title="Delete room" className="absolute left-3 top-3 grid size-7 place-items-center rounded-full bg-panel/80 text-fg-muted backdrop-blur transition-colors hover:bg-panel hover:text-danger">
            <Icon icon={Delete02Icon} size={14} />
          </button>
        )}
        <div className="absolute right-3 top-3 flex items-center gap-1.5">
          <span className="inline-flex size-6 items-center justify-center rounded-full bg-panel/80 text-fg-muted backdrop-blur" title={r.visibility}>
            <Icon icon={VisIcon} size={12} />
          </span>
          {live ? (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-panel/85 px-2.5 text-[11.5px] font-semibold text-success backdrop-blur">
              <LiveDot /> Live
            </span>
          ) : (
            <span className="inline-flex h-6 items-center gap-1.5 rounded-full bg-panel/85 px-2.5 text-[11.5px] font-medium text-fg-muted backdrop-blur">
              <Icon icon={Clock01Icon} size={12} /> {r.starts}
            </span>
          )}
        </div>
        <span className="absolute -bottom-6 left-4 rounded-xl ring-2 ring-panel"><RoomArt art={r.art} size={46} /></span>
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-8">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate text-[15px] font-semibold tracking-[-0.015em] text-fg">{r.name}</h3>
            <p className="truncate text-[13px] text-fg-muted">{r.topic}</p>
          </div>
          <span className="mt-0.5 shrink-0 rounded-md bg-subtle px-1.5 py-0.5 text-[11.5px] font-medium text-fg-muted">{r.track}</span>
        </div>
        <p className="mt-2 text-[12.5px] leading-snug text-fg-subtle">{r.focus}</p>

        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <div className="flex min-w-0 items-center gap-2.5">
            <Stack ids={r.members} extra={Math.max(0, count - Math.min(4, r.members.length))} />
            <div className="min-w-0">
              <p className="text-[12px] tabular-nums text-fg-muted">{live ? `${count} / ${r.capacity}` : `${r.members.length} going`}</p>
              {live && (
                <div className="mt-1 h-1 w-14 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                  <div className={cn("h-full rounded-full", pct > 85 ? "bg-streak" : "bg-success")} style={{ width: `${pct}%` }} />
                </div>
              )}
            </div>
          </div>

          {live ? (
            full ? (
              <span className="inline-flex h-8 shrink-0 items-center rounded-lg border border-line px-3.5 text-[12.5px] font-semibold text-fg-subtle">Full</span>
            ) : (
              <Link
                href={`/community/rooms/${r.id}`}
                onClick={() => !joined && onJoin()}
                className={cn(
                  "inline-flex h-8 shrink-0 items-center rounded-lg px-3.5 text-[12.5px] font-semibold transition-[opacity,transform] active:scale-[0.97]",
                  joined ? "border border-line text-fg-muted hover:bg-hover" : " btn-primary",
                )}
              >
                {joined ? "Open" : "Join"}
              </Link>
            )
          ) : (
            <button type="button" aria-pressed={reminded} onClick={onRemind} className={cn(ghostBtn, reminded && "border-accent bg-accent-soft text-accent-fg hover:bg-accent-soft")}>
              {reminded && <Icon icon={Tick02Icon} size={12} strokeWidth={3} />}
              {reminded ? "Reminder set" : "Remind me"}
            </button>
          )}
        </div>
      </div>
      <p className="sr-only">Hosted by {people[r.host].name}</p>
    </li>
  );
}

const STEPS = [
  { title: "Name your room", sub: "What are you studying together?" },
  { title: "Who can join", sub: "Pick how people get in." },
  { title: "Timer and start", sub: "How the session runs, and when." },
];

const VIS: { id: Visibility; sub: string }[] = [
  { id: "Public", sub: "Anyone in your college can find and join it" },
  { id: "Friends", sub: "Only friends you invite, or friends with your link" },
  { id: "Invite only", sub: "Hidden from the list. Only people with your link" },
];

function CreateDialog({ onClose, onCreate }: { onClose: () => void; onCreate: (r: Omit<Room, "id" | "inviteCode">) => void }) {
  const [name, setName] = useState("");
  const [topics, setTopics] = useState<string[]>([]);
  const [topicDraft, setTopicDraft] = useState("");
  const [track, setTrack] = useState<string>(TRACKS[0]);
  const [vis, setVis] = useState<Visibility>("Public");
  const [size, setSize] = useState(10);
  const [when, setWhen] = useState<"now" | "later">("now");
  const [rhythm, setRhythm] = useState<(typeof RHYTHMS)[number]["id"]>("deep");
  // Three short steps instead of one long form: the basics, who can join, then the timer and start.
  const [step, setStep] = useState(0);
  const valid = name.trim().length >= 3;
  const last = step === STEPS.length - 1;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Topics are typed on one line and split at commas, so "Graphs, BFS, DFS" becomes three chips.
  const addTopics = (raw: string) => {
    const parts = raw.split(",").map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return topics;
    const next = [...new Set([...topics, ...parts])].slice(0, 6);
    setTopics(next);
    return next;
  };

  const submit = () => {
    if (!valid) return;
    const list = topicDraft.trim() ? addTopics(topicDraft) : topics;
    const r = RHYTHMS.find((x) => x.id === rhythm) ?? RHYTHMS[1];
    const settings = { focusMin: r.focusMin, breakMin: r.breakMin, longBreakMin: r.longBreakMin };
    onCreate({
      name: name.trim(),
      topic: list.length ? list.join(", ") : "Open study",
      topics: list.length ? list : undefined,
      track,
      hue: 230,
      art: TRACK_ART[track] ?? "graph",
      status: when === "now" ? "live" : "scheduled",
      starts: when === "later" ? "Tonight, 9:00 PM" : undefined,
      members: ["you"],
      online: 0,
      capacity: size,
      host: "you",
      visibility: vis,
      focus: rhythmLabel({ ...DEFAULT, ...settings }),
      mine: true,
      admins: [],
      invited: [],
      settings,
    });
  };

  return (
    <div className="fixed inset-0 z-[55] grid place-items-center p-3 sm:p-6">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 animate-fade bg-scrim" />
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-room-title"
        onSubmit={(e) => {
          e.preventDefault();
          if (!last) {
            if (!valid) return;
            if (topicDraft.trim()) {
              addTopics(topicDraft);
              setTopicDraft("");
            }
            return setStep(step + 1);
          }
          submit();
        }}
        className="relative max-h-full w-full max-w-[460px] animate-pop overflow-y-auto rounded-3xl border border-line bg-elevated p-6 shadow-pop"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Step {step + 1} of {STEPS.length}</p>
            <h2 id="create-room-title" className="mt-1 text-[20px] font-semibold tracking-[-0.025em] text-fg">{STEPS[step].title}</h2>
            <p className="mt-0.5 text-[13.5px] text-fg-muted">{STEPS[step].sub}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close" className="grid size-8 shrink-0 place-items-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={16} />
          </button>
        </div>

        <div className="mt-4 flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={STEPS.length} aria-valuenow={step + 1} aria-label="Create room progress">
          {STEPS.map((_, i) => (
            <span key={i} className={cn("h-1.5 flex-1 rounded-full transition-colors", i <= step ? "bg-accent" : "bg-accent/15")} />
          ))}
        </div>

        {step === 0 && (
          <>
            <Field label="Room name">
              <input autoFocus value={name} onChange={(e) => setName(e.target.value)} maxLength={40} placeholder="e.g. Graphs revision" className={inputCls} />
            </Field>
            <Field label="What are you working on?">
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-line bg-panel px-2 py-1.5 focus-within:border-line-strong">
                {topics.map((t) => (
                  <span key={t} className="inline-flex h-7 items-center gap-1 rounded-lg bg-subtle pl-2.5 pr-1 text-[13px] font-medium text-fg">
                    {t}
                    <button type="button" aria-label={`Remove ${t}`} onClick={() => setTopics(topics.filter((x) => x !== t))} className="grid size-5 place-items-center rounded-md text-fg-subtle hover:bg-hover hover:text-fg">
                      <Icon icon={Cancel01Icon} size={11} strokeWidth={2.4} />
                    </button>
                  </span>
                ))}
                {topics.length < 6 && (
                  <input
                    value={topicDraft}
                    aria-label="Topics, separated by commas"
                    onChange={(e) => {
                      const v = e.target.value;
                      if (v.includes(",")) {
                        addTopics(v);
                        setTopicDraft("");
                      } else setTopicDraft(v);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && topicDraft.trim()) {
                        e.preventDefault();
                        addTopics(topicDraft);
                        setTopicDraft("");
                      }
                      if (e.key === "Backspace" && !topicDraft && topics.length) setTopics(topics.slice(0, -1));
                    }}
                    onBlur={() => {
                      if (topicDraft.trim()) {
                        addTopics(topicDraft);
                        setTopicDraft("");
                      }
                    }}
                    maxLength={40}
                    placeholder={topics.length ? "Add another" : "Graphs, BFS, DFS"}
                    className="h-7 min-w-[120px] flex-1 bg-transparent px-1.5 text-[14px] text-fg outline-none placeholder:text-fg-subtle"
                  />
                )}
              </div>
              <p className="mt-1.5 text-[12.5px] text-fg-subtle">Optional. Type a topic and press comma or Enter to add the next one.</p>
            </Field>
            <Field label="Track">
              <div className="flex flex-wrap gap-1.5">
                {TRACKS.map((t) => (
                  <Pill key={t} on={track === t} onClick={() => setTrack(t)}>{t}</Pill>
                ))}
              </div>
            </Field>
          </>
        )}

        {step === 1 && (
          <>
            <Field label="Who can join">
              <div role="radiogroup" aria-label="Who can join" className="flex flex-col gap-2">
                {VIS.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    role="radio"
                    aria-checked={vis === v.id}
                    onClick={() => setVis(v.id)}
                    className={cn("rounded-xl border px-3.5 py-2.5 text-left transition-colors", vis === v.id ? "border-accent bg-accent-soft/60" : "border-line hover:border-line-strong")}
                  >
                    <span className="block text-[13.5px] font-medium text-fg">{v.id}</span>
                    <span className="block text-[12.5px] text-fg-muted">{v.sub}</span>
                  </button>
                ))}
              </div>
            </Field>
            <Field label="Seats">
              <div className="flex gap-1.5">
                {[5, 10, 20].map((n) => (
                  <Pill key={n} on={size === n} onClick={() => setSize(n)}>{n}</Pill>
                ))}
              </div>
            </Field>
          </>
        )}

        {step === 2 && (
          <>
            <Field label="Timer rhythm">
              <div role="radiogroup" aria-label="Timer rhythm" className="grid gap-2">
                {RHYTHMS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    role="radio"
                    aria-checked={rhythm === r.id}
                    onClick={() => setRhythm(r.id)}
                    className={cn("flex items-baseline justify-between gap-3 rounded-xl border px-3.5 py-2.5 text-left transition-colors", rhythm === r.id ? "border-accent bg-accent-soft/60" : "border-line hover:border-line-strong")}
                  >
                    <span className="text-[13.5px] font-medium text-fg">{r.label}</span>
                    <span className="text-[12.5px] text-fg-muted">{r.sub}</span>
                  </button>
                ))}
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-fg-subtle">You control the timer. In room settings you can let admins or everyone control it, and choose who adds resources.</p>
            </Field>
            <Field label="Start">
              <div className="flex gap-1.5">
                <Pill on={when === "now"} onClick={() => setWhen("now")}>Now</Pill>
                <Pill on={when === "later"} onClick={() => setWhen("later")}>Tonight</Pill>
              </div>
            </Field>
          </>
        )}

        <div className="mt-6 flex gap-2">
          {step === 0 ? (
            <button type="button" onClick={onClose} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Cancel</button>
          ) : (
            <button type="button" onClick={() => setStep(step - 1)} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Back</button>
          )}
          <button type="submit" disabled={!valid} className="h-10 flex-1 rounded-xl btn-primary text-[14px] font-semibold transition-[opacity,transform] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40">
            {!last ? "Next" : when === "now" ? "Create and join" : "Schedule room"}
          </button>
        </div>
      </form>
    </div>
  );
}

const inputCls = "h-10 w-full rounded-xl border border-line bg-panel px-3 text-[14px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">{label}</p>
      {children}
    </div>
  );
}

function Pill({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={cn("h-8 rounded-lg border px-3 text-[13px] font-medium transition-colors", on ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:border-line-strong hover:text-fg")}
    >
      {children}
    </button>
  );
}


/** Paste an invite link or code from a friend and go straight to that room. */
function JoinWithLink({ rooms }: { rooms: Room[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [miss, setMiss] = useState(false);
  return (
    <Rail title="Have an invite?">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const hit = findByInvite(text, rooms);
          if (!hit) return setMiss(true);
          router.push(`/community/rooms/${hit.id}?invite=${hit.code}`);
        }}
      >
        <label className="block">
          <span className="sr-only">Invite link or code</span>
          <input
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setMiss(false);
            }}
            placeholder="Paste a link or code"
            aria-invalid={miss}
            className="h-9 w-full rounded-xl border border-line bg-panel px-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-accent focus:outline-none aria-[invalid=true]:border-danger"
          />
        </label>
        {miss && <p className="mt-1.5 text-[12.5px] text-danger" role="alert">We can&apos;t find a room for that. Check the link with the host.</p>}
        <button type="submit" disabled={!text.trim()} className="btn-primary mt-2.5 inline-flex h-9 w-full items-center justify-center rounded-xl text-[13.5px] font-semibold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">Join room</button>
      </form>
    </Rail>
  );
}
