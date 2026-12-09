"use client";

import { Add01Icon, ArrowLeft01Icon, BookOpen01Icon, Cancel01Icon, CodeIcon, Forward01Icon, Link01Icon, Globe02Icon, Logout02Icon, LockIcon, Delete02Icon, MoreHorizontalIcon, PauseIcon, PlayIcon, SentIcon, Settings02Icon, Tick02Icon, UserAdd01Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { roomsStore, useJoined } from "@/lib/community/rooms-store";
import { usePopover } from "@/lib/use-popover";
import { Icon, menuItem, popoverPanel } from "../ui";
import { RoomArt } from "./art";
import { allowed, people, rhythmLabel, roleOf, settingsOf, type Control, type Role, type Room } from "./data";
import { InviteDialog, RoomDialog } from "./room-access";
import { SettingsDialog } from "./room-settings";
import { LiveDot, Person, Segmented } from "./shared";
import { SenTab } from "./room-sen";

type Phase = "focus" | "break";
type Status = "focusing" | "break" | "away" | "invited";
type Clockwork = { phase: Phase; left: number; block: number; long: boolean };

export function RoomView({ room }: { room: Room }) {
  const router = useRouter();
  const params = useSearchParams();
  const joined = useJoined();
  // Preview shortcut: add ?phase=break to the URL to see the break-time recap without waiting for the timer.
  const previewBreak = params.get("phase") === "break";
  const cfg = settingsOf(room);
  const FOCUS = cfg.focusMin * 60;
  const BREAK = cfg.breakMin * 60;
  const LONG = cfg.longBreakMin * 60;
  const rounds = cfg.rounds;
  const isHost = room.host === "you";
  // A room you host starts fresh and waits for you to press start. Other live rooms are already under way.
  const [t, setT] = useState<Clockwork>(
    previewBreak
      ? { phase: "break", left: BREAK - 20, block: 2, long: false }
      : { phase: "focus", left: room.status === "live" && !isHost ? FOCUS - 17 * 60 - 50 : FOCUS, block: room.status === "live" && !isHost ? 2 : 1, long: false },
  );
  const [running, setRunning] = useState(room.status === "live" && !isHost);
  const [inviting, setInviting] = useState(params.get("new") === "1");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const menu = usePopover();
  const { phase, left, block, long } = t;
  const role = roleOf(room, "you");
  const canControl = allowed(room, "you", cfg.timerControl);
  const canInvite = role !== "member" || room.visibility === "Public";
  const total = phase === "focus" ? FOCUS : long ? LONG : BREAK;

  // When a phase ends: a focus block leads to a short break, or to the long break after the last block of the round.
  const next = (s: Clockwork): Clockwork =>
    s.phase === "focus"
      ? s.block >= rounds
        ? { phase: "break", left: LONG, block: s.block, long: true }
        : { phase: "break", left: BREAK, block: s.block, long: false }
      : { phase: "focus", left: FOCUS, block: s.long ? 1 : s.block + 1, long: false };

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setT((s) => (s.left > 1 ? { ...s, left: s.left - 1 } : next(s))), 1000);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, FOCUS, BREAK, LONG, rounds]);

  const leave = () => {
    if (!isHost) roomsStore.setJoined(joined.filter((x) => x !== room.id));
    router.push("/community/rooms");
  };

  const here = [...new Set([...room.members, "you"])];
  const pending = (room.invited ?? []).filter((id) => !here.includes(id));
  const roster = [...here, ...pending];
  const statusOf = (id: string, i: number): Status => (pending.includes(id) ? "invited" : id === "you" ? (phase === "break" ? "break" : "focusing") : phase === "break" ? "break" : i % 4 === 3 ? "away" : "focusing");
  const fresh = isHost && room.members.length <= 1;
  const VisIcon = room.visibility === "Public" ? Globe02Icon : room.visibility === "Friends" ? UserGroupIcon : LockIcon;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href="/community/rooms" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Study rooms
      </Link>

      <header className="mt-3 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <div className="flex min-w-0 items-center gap-4">
          <RoomArt art={room.art} size={52} />
          <div className="min-w-0">
            <h1 className="truncate text-[26px] font-semibold leading-tight tracking-[-0.035em] text-fg">{room.name}</h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-fg-muted">
              {!room.topics && (
                <>
                  <span>{room.topic}</span>
                  <span className="text-fg-subtle">·</span>
                </>
              )}
              <span className="inline-flex items-center gap-1.5 text-success"><LiveDot /> {here.length} here</span>
              <span className="text-fg-subtle">·</span>
              <span className="inline-flex items-center gap-1 text-fg-subtle"><Icon icon={VisIcon} size={13} /> {room.visibility}</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {canInvite && (
            <button type="button" onClick={() => setInviting(true)} className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
              <Icon icon={UserAdd01Icon} size={16} /> Invite
            </button>
          )}
          {isHost && (
            <button type="button" onClick={() => setSettingsOpen(true)} aria-label="Room settings" title="Room settings" className="grid size-9 place-items-center rounded-xl border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
              <Icon icon={Settings02Icon} size={17} />
            </button>
          )}
          <div {...menu.rootProps} className="relative">
            <button type="button" aria-haspopup="menu" aria-label="More room actions" title="More" {...menu.triggerProps} className="grid size-9 place-items-center rounded-xl border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg aria-expanded:border-line-strong aria-expanded:bg-hover aria-expanded:text-fg">
              <Icon icon={MoreHorizontalIcon} size={18} />
            </button>
            {menu.open && (
              <div {...menu.panelProps} role="menu" aria-label="Room actions" className={cn(popoverPanel, "right-0 top-full mt-1.5 w-[200px] origin-top-right")}>
                <button type="button" role="menuitem" onClick={() => { menu.close(false); leave(); }} className={cn(menuItem, "text-danger! hover:bg-danger/10")}>
                  <Icon icon={Logout02Icon} size={15} /> Leave room
                </button>
                {isHost && (
                  <button type="button" role="menuitem" onClick={() => { menu.close(false); setDeleting(true); }} className={cn(menuItem, "text-danger! hover:bg-danger/10")}>
                    <Icon icon={Delete02Icon} size={15} /> Delete room
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <Timer
            phase={phase}
            left={left}
            total={total}
            running={running}
            block={block}
            rounds={rounds}
            long={long}
            focusSec={FOCUS}
            breakSec={BREAK}
            longSec={LONG}
            canControl={canControl}
            who={cfg.timerControl}
            hostId={room.host}
            hostName={people[room.host].name}
            onToggle={() => setRunning((r) => !r)}
            onSkip={() => setT((s) => next(s))}
            onExtend={() => setT((s) => ({ ...s, left: s.left + 300 }))}
            focus={rhythmLabel(cfg)}
          />

          <section aria-label="Members" className="rounded-2xl border border-line bg-panel">
            <header className="flex items-baseline justify-between gap-3 px-5 pb-3 pt-4">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">In the room</h2>
              <p className="text-[12.5px] tabular-nums text-fg-subtle">
                {roster.filter((id, i) => ["focusing", "break"].includes(statusOf(id, i))).length} active · {here.length} of {room.capacity}
              </p>
            </header>
            <ul className="grid gap-x-2 gap-y-0.5 px-3 pb-3 sm:grid-cols-2">
              {roster.map((id, i) => (
                <Member key={id} id={id} status={statusOf(id, i)} role={roleOf(room, id)} you={id === "you"} onRole={isHost && id !== "you" ? (act) => {
                  if (act === "admin") roomsStore.update(room.id, { admins: [...(room.admins ?? []), id] });
                  if (act === "member") roomsStore.update(room.id, { admins: (room.admins ?? []).filter((x) => x !== id) });
                  if (act === "remove") roomsStore.update(room.id, { members: room.members.filter((x) => x !== id), invited: (room.invited ?? []).filter((x) => x !== id), admins: (room.admins ?? []).filter((x) => x !== id) });
                } : undefined} />
              ))}
            </ul>
          </section>
        </div>

        <SidePanel room={room} phase={phase} block={block} fresh={fresh} canAdd={allowed(room, "you", cfg.resourceControl)} canModerate={role !== "member"} />
      </div>

      {inviting && <InviteDialog room={room} onClose={() => setInviting(false)} />}
      {settingsOpen && <SettingsDialog room={room} onClose={() => setSettingsOpen(false)} />}
      {deleting && (
        <RoomDialog title={`Delete ${room.name}?`} subtitle="Everyone is removed and the invite link stops working. This cannot be undone." onClose={() => setDeleting(false)}>
          <div className="mt-6 flex justify-end gap-2">
            <button type="button" onClick={() => setDeleting(false)} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Keep it</button>
            <button
              type="button"
              autoFocus
              onClick={() => {
                roomsStore.remove(room.id);
                router.push("/community/rooms");
              }}
              className="h-10 rounded-xl bg-danger px-4 text-[14px] font-semibold text-white active:scale-[0.98]"
            >
              Delete room
            </button>
          </div>
        </RoomDialog>
      )}
    </div>
  );
}

function fmtDur(s: number) {
  const m = Math.max(0, Math.round(s / 60));
  return m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`;
}

function fmt(s: number) {
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const n2 = (v: number) => Math.round(v * 100) / 100;

function Clock({ shown, pct, isFocus, running }: { shown: number; pct: number; isFocus: boolean; running: boolean }) {
  const id = useId();
  const C = 110;
  const r = 88;
  const circ = 2 * Math.PI * r;
  const [from, to] = isFocus ? ["#38bdf8", "#818cf8"] : ["#34d399", "#2dd4bf"];
  const accent = isFocus ? "#38bdf8" : "#34d399";
  const ang = pct * 2 * Math.PI - Math.PI / 2;
  const min = Math.floor(shown / 60);
  const sec = shown % 60;

  return (
    <div className="relative size-[220px] shrink-0" role="timer" aria-label={`${fmt(shown)} left`}>
      <svg viewBox="0 0 220 220" className="size-full" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}a`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={from} />
            <stop offset="1" stopColor={to} />
          </linearGradient>
          <radialGradient id={`${id}d`} cx="0.5" cy="0.35" r="0.75">
            <stop offset="0" stopColor="white" stopOpacity="0.09" />
            <stop offset="1" stopColor="white" stopOpacity="0.02" />
          </radialGradient>
        </defs>

        {Array.from({ length: 60 }, (_, i) => {
          const a = (i * 6 - 90) * (Math.PI / 180);
          const major = i % 5 === 0;
          const r1 = major ? 100 : 103;
          const lit = i / 60 < pct;
          return (
            <line
              key={i}
              x1={n2(C + r1 * Math.cos(a))}
              y1={n2(C + r1 * Math.sin(a))}
              x2={n2(C + 107 * Math.cos(a))}
              y2={n2(C + 107 * Math.sin(a))}
              stroke={lit ? accent : "white"}
              strokeOpacity={lit ? (major ? 0.95 : 0.6) : major ? 0.28 : 0.14}
              strokeWidth={major ? 2 : 1.2}
              strokeLinecap="round"
            />
          );
        })}

        <circle cx={C} cy={C} r={r - 11} fill={`url(#${id}d)`} />
        <circle cx={C} cy={C} r={r - 11} fill="none" stroke="white" strokeOpacity="0.07" />
        <circle cx={C} cy={C} r={r} fill="none" stroke="white" strokeOpacity="0.09" strokeWidth="8" />
        <circle
          cx={C}
          cy={C}
          r={r}
          fill="none"
          stroke={`url(#${id}a)`}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={n2(circ)}
          strokeDashoffset={n2(circ * (1 - pct))}
          transform={`rotate(-90 ${C} ${C})`}
          style={{ filter: `drop-shadow(0 0 6px ${accent}88)` }}
          className="transition-[stroke-dashoffset] duration-1000 ease-linear"
        />
        {pct > 0.005 && (
          <circle cx={n2(C + r * Math.cos(ang))} cy={n2(C + r * Math.sin(ang))} r="5.5" fill="white" stroke={accent} strokeWidth="2.5" style={{ filter: `drop-shadow(0 0 5px ${accent})` }} className="transition-[cx,cy] duration-1000 ease-linear" />
        )}
      </svg>

      <div className="absolute inset-0 grid place-content-center text-center">
        <span className={cn("mx-auto rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.12em]", isFocus ? "bg-[#38bdf8]/15 text-[#7dd3fc]" : "bg-[#34d399]/15 text-[#6ee7b7]")}>
          {isFocus ? "Focus" : "Break"}
        </span>
        <span className="mt-2 flex items-baseline justify-center text-[42px] font-semibold leading-none tabular-nums tracking-[-0.045em]">
          {String(min).padStart(2, "0")}
          <span className={cn("mx-px -translate-y-1 text-white/45", running && "animate-pulse")}>:</span>
          {String(sec).padStart(2, "0")}
        </span>
        <span className="mt-2 text-[12px] tabular-nums text-white/45">{min === 0 ? "less than a minute" : `${min} min left`}</span>
      </div>
    </div>
  );
}

function Timer({ phase, left, total, running, block, rounds, long, focusSec, breakSec, longSec, canControl, who, hostId, hostName, onToggle, onSkip, onExtend, focus }: { phase: Phase; left: number; total: number; running: boolean; block: number; rounds: number; long: boolean; focusSec: number; breakSec: number; longSec: number; canControl: boolean; who: Control; hostId: string; hostName: string; onToggle: () => void; onSkip: () => void; onExtend: () => void; focus: string }) {
  const shown = Math.max(0, left);
  const pct = Math.max(0, 1 - shown / Math.max(total, shown, 1));
  const isFocus = phase === "focus";
  const b = Math.min(block, rounds);
  // Time left in the whole round: what remains of this phase, plus the blocks and breaks still to come.
  const remaining = isFocus ? shown + focusSec * (rounds - b) + breakSec * Math.max(0, rounds - b - 1) + longSec : long ? shown : shown + focusSec * (rounds - b) + breakSec * Math.max(0, rounds - b - 1) + longSec;
  const fresh = !running && isFocus && block === 1 && left === total;
  const controller = who === "host" ? `${hostName.split(" ")[0]} controls` : who === "admins" ? `${hostName.split(" ")[0]} and admins control` : "Anyone can control";
  return (
    <section aria-label="Session timer" className="relative overflow-hidden rounded-3xl bg-[#0f172a] text-white shadow-pop">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_90%_at_90%_0%,rgb(0_163_255/0.28),transparent_65%),radial-gradient(45%_70%_at_0%_100%,rgb(139_92_246/0.2),transparent_70%)]" />
      <div className="relative flex flex-col items-center gap-7 p-7 sm:flex-row sm:gap-10 sm:p-8">
        <Clock shown={shown} pct={pct} isFocus={isFocus} running={running} />

        <div className="min-w-0 flex-1">
          <p className="flex items-center justify-center gap-2 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/50 sm:justify-start">
            {running ? <LiveDot /> : <span className="size-1.5 rounded-full bg-white/30" />}
            {running ? "Live session" : fresh ? "Not started" : "Paused"}
          </p>
          <h2 className="mt-2.5 text-center text-[30px] font-semibold leading-[1.1] tracking-[-0.035em] sm:text-left">
            {isFocus ? (running ? "Everyone is heads down" : fresh ? "Ready when you are" : "Session paused") : long ? "Long break, you earned it" : "Take a short break"}
          </h2>
          <p className="mt-1.5 text-center text-[14px] text-white/55 sm:text-left">{focus}</p>

          <dl className="mt-5 grid grid-cols-2 gap-2.5">
            {[
              [isFocus ? (block >= rounds ? "Long break in" : "Break in") : "Back to focus in", fmtDur(shown)],
              ["Session ends in", fmtDur(remaining)],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-white/[0.06] px-3.5 py-2.5 ring-1 ring-white/10">
                <dt className="text-[11.5px] text-white/45">{l}</dt>
                <dd className="mt-0.5 text-[16px] font-semibold tabular-nums tracking-[-0.01em]">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-5">
            <div className="flex items-baseline justify-between text-[12px] text-white/50">
              <span>Blocks</span>
              <span className="tabular-nums">{Math.min(block, rounds)} of {rounds}</span>
            </div>
            <div className="mt-2 flex gap-1.5" aria-hidden="true">
              {Array.from({ length: rounds }, (_, i) => i + 1).map((n) => {
                const fill = n < block ? 100 : n === block ? (isFocus ? pct * 100 : 100) : 0;
                return (
                  <span key={n} className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/12">
                    <span className="block h-full rounded-full bg-[#38bdf8] transition-[width] duration-1000 ease-linear" style={{ width: `${fill}%` }} />
                  </span>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 sm:justify-start">
            {canControl ? (
              <>
                <button type="button" onClick={onToggle} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white px-6 text-[14.5px] font-semibold text-[#0f172a] transition-transform hover:bg-white/90 active:scale-[0.98]">
                  <Icon icon={running ? PauseIcon : PlayIcon} size={15} strokeWidth={2.2} /> {running ? "Pause" : fresh ? "Start session" : "Resume"}
                </button>
                {!fresh && (
                  <button type="button" onClick={onSkip} className="inline-flex h-11 items-center gap-2 rounded-xl bg-white/10 px-4 text-[13.5px] font-medium ring-1 ring-white/15 transition-colors hover:bg-white/15">
                    <Icon icon={Forward01Icon} size={15} /> {isFocus ? "Skip to break" : "Skip break"}
                  </button>
                )}
                {!fresh && (
                  <button type="button" onClick={onExtend} className="inline-flex h-11 items-center rounded-xl bg-white/10 px-4 text-[13.5px] font-medium tabular-nums ring-1 ring-white/15 transition-colors hover:bg-white/15">
                    +5 min
                  </button>
                )}
              </>
            ) : (
              <p className="flex items-center gap-2.5 text-[12.5px] text-white/50">
                <span className="rounded-full ring-2 ring-[#0f172a]"><Person id={hostId} size={22} /></span>
                <span><span className="text-white/80">{controller}</span> the timer for everyone</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

const STATUS: Record<Status, { label: string; dot: string; text: string }> = {
  focusing: { label: "Focusing", dot: "bg-success", text: "text-success" },
  break: { label: "On break", dot: "bg-accent", text: "text-accent-fg" },
  away: { label: "Away", dot: "bg-line-strong", text: "text-fg-subtle" },
  invited: { label: "Invited", dot: "bg-line-strong", text: "text-fg-subtle" },
};

function Member({ id, status, role, you, onRole }: { id: string; status: Status; role: Role; you: boolean; onRole?: (a: "admin" | "member" | "remove") => void }) {
  const p = people[id];
  const st = STATUS[status];
  const pop = usePopover();
  return (
    <li className={cn("flex items-center gap-3 rounded-xl px-2.5 py-2", you && "bg-accent-soft/40")}>
      <Person id={id} size={34} />
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-[13.5px] font-medium text-fg">
          <span className="truncate">{you ? "You" : p.name}</span>
          {role !== "member" && <span className="shrink-0 rounded bg-subtle px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.04em] text-fg-muted">{role === "host" ? "Host" : "Admin"}</span>}
        </p>
      </div>
      <span className={cn("inline-flex shrink-0 items-center gap-1.5 text-[12px]", st.text)}>
        <span className={cn("size-1.5 rounded-full", st.dot)} />
        {st.label}
      </span>
      {onRole && (
        <div {...pop.rootProps} className="relative">
          <button type="button" aria-haspopup="menu" aria-label={`Manage ${p.name}`} {...pop.triggerProps} className="grid size-7 place-items-center rounded-lg text-fg-subtle transition-colors hover:bg-hover hover:text-fg aria-expanded:bg-hover aria-expanded:text-fg">
            <Icon icon={MoreHorizontalIcon} size={16} />
          </button>
          {pop.open && (
            <div {...pop.panelProps} role="menu" aria-label={`Manage ${p.name}`} className={cn(popoverPanel, "right-0 top-full mt-1 w-[190px] origin-top-right")}>
              {status !== "invited" && (
                <button type="button" role="menuitem" onClick={() => { onRole(role === "admin" ? "member" : "admin"); pop.close(); }} className={menuItem}>
                  {role === "admin" ? "Remove admin" : "Make admin"}
                </button>
              )}
              <button type="button" role="menuitem" onClick={() => { onRole("remove"); pop.close(); }} className={cn(menuItem, "text-danger! hover:bg-danger/10")}>
                {status === "invited" ? "Cancel invite" : "Remove from room"}
              </button>
            </div>
          )}
        </div>
      )}
    </li>
  );
}

type Tab = "sen" | "chat" | "goals" | "resources";
type Goal = { id: number; text: string; done: boolean };

function SidePanel({ room, phase, block, fresh, canAdd, canModerate }: { room: Room; phase: Phase; block: number; fresh: boolean; canAdd: boolean; canModerate: boolean }) {
  const [tab, setTab] = useState<Tab>("sen");
  // A room you host starts with the topics you typed when you made it, as goals you can tick off.
  // Rooms you only joined keep the shared sample goals.
  const own = room.host === "you";
  const topicGoals = (room.topics?.length ? room.topics : room.topic && room.topic !== "Open study" ? [room.topic] : []).map((text, i) => ({ id: i + 1, text, done: false }));
  const [goals, setGoals] = useState<Goal[]>(
    own
      ? (room.goals ?? topicGoals)
      : [
          { id: 1, text: "Finish Graphs, Ch. 7", done: true },
          { id: 2, text: "Solve 2 BFS problems", done: false },
          { id: 3, text: "Review notes from yesterday", done: false },
        ],
  );
  useEffect(() => {
    if (own) roomsStore.update(room.id, { goals });
  }, [goals, own, room.id]);
  const addGoal = (text: string) => setGoals((g) => (g.some((x) => x.text === text) ? g : [...g, { id: Date.now(), text, done: false }]));
  return (
    <aside aria-label="Room tools" className="relative h-[520px] lg:h-auto lg:min-h-[520px]">
      <section className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-panel lg:absolute lg:inset-0">
        <div className="border-b border-line p-2.5">
          <Segmented
            full
            label="Room tools"
            value={tab}
            onChange={setTab}
            options={[
              { id: "sen", label: "Sen" },
              { id: "chat", label: "Chat" },
              { id: "goals", label: "Goals" },
              { id: "resources", label: "Resources" },
            ]}
          />
        </div>
        {tab === "sen" && <SenTab room={room} phase={phase} block={block} goals={goals.map((g) => g.text)} onAddGoal={addGoal} />}
        {tab === "chat" && <Chat room={room} fresh={fresh} />}
        {tab === "goals" && <Goals goals={goals} setGoals={setGoals} />}
        {tab === "resources" && <Resources fresh={fresh} canAdd={canAdd} canModerate={canModerate} who={settingsOf(room).resourceControl} hostName={people[room.host].name} />}
      </section>
    </aside>
  );
}

type Msg = { id: number; who: string; text: string; time: string };

function Chat({ room, fresh }: { room: Room; fresh: boolean }) {
  const [msgs, setMsgs] = useState<Msg[]>(fresh ? [] : [
    { id: 1, who: room.members[0], text: "Starting block 2. Anyone stuck on BFS vs DFS?", time: "18m" },
    { id: 2, who: room.members[1] ?? room.members[0], text: "I'll do the cycle detection problem first.", time: "12m" },
    { id: 3, who: room.members[2] ?? room.members[0], text: "Sharing my notes on visited arrays after the break.", time: "6m" },
  ]);
  const [text, setText] = useState("");
  const list = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = list.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setMsgs((m) => [...m, { id: Date.now(), who: "you", text: t, time: "now" }]);
    setText("");
  };

  return (
    <>
      <ul ref={list} className="thin-scroll flex flex-1 flex-col gap-3.5 overflow-y-auto p-4" aria-live="polite">
        {msgs.length === 0 && <li className="m-auto max-w-[30ch] text-center text-[13px] leading-relaxed text-fg-subtle">No messages yet. Say hi, or share what you are working on.</li>}
        {msgs.map((m) => (
          <li key={m.id} className="flex items-start gap-2.5">
            <Person id={m.who} size={28} />
            <div className="min-w-0">
              <p className="text-[12.5px] text-fg-subtle">
                <span className="font-medium text-fg">{m.who === "you" ? "You" : people[m.who].name.split(" ")[0]}</span> · {m.time}
              </p>
              <p className="mt-0.5 break-words text-[13.5px] leading-snug text-fg-muted">{m.text}</p>
            </div>
          </li>
        ))}
      </ul>
      <form onSubmit={send} className="flex gap-2 border-t border-line p-3">
        <label className="flex-1">
          <span className="sr-only">Message</span>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={300} placeholder="Message the room" className="h-9 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
        </label>
        <button type="submit" disabled={!text.trim()} aria-label="Send" className="grid size-9 place-items-center rounded-xl bg-fg text-panel transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-subtle">
          <Icon icon={SentIcon} size={15} />
        </button>
      </form>
    </>
  );
}

function Goals({ goals, setGoals }: { goals: Goal[]; setGoals: React.Dispatch<React.SetStateAction<Goal[]>> }) {
  const [text, setText] = useState("");
  const done = goals.filter((g) => g.done).length;

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setGoals((g) => [...g, { id: Date.now(), text: t, done: false }]);
    setText("");
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <div className="px-4 pb-1 pt-4">
        <div className="flex items-baseline justify-between text-[12.5px]">
          <span className="font-medium text-fg">Your goals for this session</span>
          <span className="tabular-nums text-fg-subtle">{done}/{goals.length}</span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
          <div className="h-full rounded-full bg-success transition-[width]" style={{ width: `${goals.length ? (done / goals.length) * 100 : 0}%` }} />
        </div>
      </div>
      <ul className="thin-scroll flex-1 overflow-y-auto px-2 py-2">
        {goals.map((g) => (
          <li key={g.id}>
            <button type="button" onClick={() => setGoals((x) => x.map((y) => (y.id === g.id ? { ...y, done: !y.done } : y)))} className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-hover">
              <span className={cn("grid size-[18px] shrink-0 place-items-center rounded-full border", g.done ? "border-success bg-success text-white" : "border-line-strong")}>
                {g.done && <Icon icon={Tick02Icon} size={11} strokeWidth={3.2} />}
              </span>
              <span className={cn("text-[13.5px]", g.done ? "text-fg-subtle line-through" : "text-fg-muted")}>{g.text}</span>
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={add} className="border-t border-line p-3">
        <label>
          <span className="sr-only">Add a goal</span>
          <input value={text} onChange={(e) => setText(e.target.value)} maxLength={80} placeholder="Add a goal and press enter" className="h-9 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
        </label>
      </form>
    </div>
  );
}

type Resource = { id: number; icon: typeof BookOpen01Icon; title: string; sub: string; href: string; by: string; external?: boolean };

function Resources({ fresh, canAdd, canModerate, who, hostName }: { fresh: boolean; canAdd: boolean; canModerate: boolean; who: Control; hostName: string }) {
  const [items, setItems] = useState<Resource[]>(fresh ? [] : [
    { id: 1, icon: BookOpen01Icon, title: "Graphs, Ch. 7", sub: "Pinned chapter · 18 min", href: "/learn/bootcamps/dsa", by: "aarav" },
    { id: 2, icon: CodeIcon, title: "Graph traversal set", sub: "6 problems · Easy to Medium", href: "/practice/problems", by: "aarav" },
    { id: 3, icon: BookOpen01Icon, title: "Cycle detection notes", sub: "Shared note", href: "/learn/my", by: "isha" },
  ]);
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    const t = title.trim();
    let href = url.trim();
    if (!t) return;
    if (href && !href.startsWith("/") && !/^https?:\/\//i.test(href)) href = "https://" + href;
    if (href.startsWith("/")) {
      /* internal link, keep as is */
    } else if (href) {
      try {
        new URL(href);
      } catch {
        setError("That link does not look right.");
        return;
      }
    }
    const external = !!href && !href.startsWith("/");
    setItems((x) => [...x, { id: Date.now(), icon: external ? Link01Icon : BookOpen01Icon, title: t, sub: external ? new URL(href).hostname.replace(/^www\./, "") : "Note", href, by: "you", external }]);
    setTitle("");
    setUrl("");
    setError("");
    setAdding(false);
  };

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <ul className="thin-scroll flex-1 overflow-y-auto p-3">
        {items.length === 0 && (
          <li className="grid h-full place-items-center px-4 text-center text-[13px] leading-relaxed text-fg-subtle">
            {canAdd ? "Nothing shared yet. Add a link, a note or a problem set for everyone in the room." : `Nothing shared yet. ${who === "host" ? hostName.split(" ")[0] : `${hostName.split(" ")[0]} and the admins`} can add resources.`}
          </li>
        )}
        {items.map((it) => {
          const body = (
            <>
              <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-subtle text-fg-muted"><Icon icon={it.icon} size={17} /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium text-fg">{it.title}</span>
                <span className="block truncate text-[12px] text-fg-subtle">{it.sub} · added by {it.by === "you" ? "you" : people[it.by].name.split(" ")[0]}</span>
              </span>
            </>
          );
          return (
            <li key={it.id} className="group flex items-center gap-1 rounded-xl transition-colors hover:bg-hover">
              {!it.href ? (
                <div className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5">{body}</div>
              ) : it.external ? (
                <a href={it.href} target="_blank" rel="noopener noreferrer" className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5">{body}</a>
              ) : (
                <Link href={it.href} className="flex min-w-0 flex-1 items-center gap-3 px-2 py-2.5">{body}</Link>
              )}
              {(it.by === "you" || canModerate) && (
                <button type="button" aria-label={`Remove ${it.title}`} onClick={() => setItems((x) => x.filter((y) => y.id !== it.id))} className="mr-1 grid size-7 shrink-0 place-items-center rounded-lg text-fg-subtle opacity-0 transition-opacity hover:bg-active hover:text-fg focus-visible:opacity-100 group-hover:opacity-100">
                  <Icon icon={Cancel01Icon} size={14} />
                </button>
              )}
            </li>
          );
        })}
      </ul>

      {adding ? (
        <form onSubmit={add} className="flex flex-col gap-2 border-t border-line p-3">
          <label>
            <span className="sr-only">Title</span>
            <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} maxLength={60} placeholder="Title, e.g. BFS cheat sheet" className="h-9 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
          </label>
          <label>
            <span className="sr-only">Link</span>
            <input value={url} onChange={(e) => { setUrl(e.target.value); setError(""); }} placeholder="Link (optional)" className="h-9 w-full rounded-xl border border-line bg-canvas px-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
          </label>
          {error && <p className="text-[12px] text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => { setAdding(false); setError(""); }} className="h-8 rounded-lg px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover">Cancel</button>
            <button type="submit" disabled={!title.trim()} className="h-8 rounded-lg bg-fg px-3.5 text-[12.5px] font-semibold text-panel transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:bg-subtle disabled:text-fg-subtle">Add resource</button>
          </div>
        </form>
      ) : canAdd ? (
        <div className="border-t border-line p-3">
          <button type="button" onClick={() => setAdding(true)} className="flex h-9 w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong text-[13px] font-medium text-fg-muted transition-colors hover:border-fg-subtle hover:text-fg">
            <Icon icon={Add01Icon} size={14} strokeWidth={2.2} /> Add a resource
          </button>
        </div>
      ) : (
        <p className="border-t border-line px-4 py-3 text-[12.5px] text-fg-subtle">Only {who === "host" ? "the host" : "the host and admins"} can add resources here.</p>
      )}
    </div>
  );
}
