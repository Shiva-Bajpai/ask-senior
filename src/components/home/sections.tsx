"use client";

import { ArrowRight01Icon, ArrowUpRight01Icon, Medal01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState, type CSSProperties, type ReactNode } from "react";
import { siCodechef, siCodeforces, siLeetcode } from "simple-icons";
import { PinArt, type PinArtKind } from "../pin-art";
import { Icon, LogoMark } from "../ui";
import { cn } from "@/lib/cn";
import { announcement, bootcamps, contests, friends, league, liveRoom } from "./data";

export function RailCard({ title, action, children, roomy = false }: { title: string; action?: ReactNode; children: ReactNode; roomy?: boolean }) {
  return (
    <section className={cn("rounded-2xl border border-line bg-panel", roomy ? "p-5" : "p-4")}>
      <header className={cn("flex items-center justify-between gap-3", roomy ? "mb-5" : "mb-3")}>
        <h2 className="text-[13.5px] font-semibold text-fg">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}

export const quietLink = "text-[12.5px] font-medium text-fg-subtle transition-colors hover:text-fg";

const HOST_LOGOS = {
  LeetCode: siLeetcode,
  Codeforces: siCodeforces,
  CodeChef: siCodechef,
} as const;

export function ContestsRail({ connected = true }: { connected?: boolean }) {
  const [going, setGoing] = useState(() => new Set(contests.filter((c) => c.registered).map((c) => c.id)));
  const toggle = (id: string) =>
    setGoing((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  // Contests from LeetCode, Codeforces and CodeChef only make sense once those accounts are linked.
  const visible = connected ? contests : contests.filter((c) => c.host === "Ask Senior");

  return (
    <RailCard roomy title="Upcoming contests" action={<Link href="/compete/contests" className={quietLink}>All</Link>}>
      <ul className="flex flex-col gap-5">
        {visible.map((c) => {
          const registered = going.has(c.id);
          return (
            <li key={c.id} className="flex items-center gap-3.5">
              {c.host === "Ask Senior" ? (
                <LogoMark size={40} />
              ) : (
                <span className="grid size-10 shrink-0 place-items-center rounded-[11px] border border-line bg-white">
                  <svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label={c.host}>
                    <path d={HOST_LOGOS[c.host].path} fill={`#${HOST_LOGOS[c.host].hex}`} />
                  </svg>
                </span>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13.5px] font-medium text-fg">{c.name}</p>
                <p className="mt-0.5 flex items-center gap-1.5 whitespace-nowrap text-[12px] text-fg-subtle">
                  <span>{c.when}</span>
                  <span aria-hidden="true">·</span>
                  <span className={cn("inline-flex items-center gap-1 tabular-nums", c.soon ? "font-medium text-accent-fg" : "text-fg-muted")}>
                    {c.soon && (
                      <span className="relative flex size-1.5">
                        <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent opacity-60 motion-reduce:animate-none" />
                        <span className="relative inline-flex size-1.5 rounded-full bg-accent" />
                      </span>
                    )}
                    in {c.countdown}
                  </span>
                </p>
              </div>
              {registered ? (
                <button
                  type="button"
                  onClick={() => toggle(c.id)}
                  aria-pressed
                  title="You're registered. Click to cancel."
                  className="inline-flex h-8 shrink-0 items-center rounded-lg bg-success/10 px-3 text-[12.5px] font-semibold text-success transition-colors hover:bg-success/15"
                >
                  Registered
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => toggle(c.id)}
                  aria-pressed={false}
                  className="h-8 shrink-0 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
                >
                  Register
                </button>
              )}
            </li>
          );
        })}
      </ul>
      {!connected && (
        <div className="mt-5 rounded-2xl bg-subtle p-4">
          <p className="text-[13.5px] font-medium text-fg">See contests from your platforms</p>
          <p className="mt-0.5 text-[12.5px] leading-snug text-fg-muted">Link your accounts and their upcoming rounds show up here.</p>
          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="flex -space-x-1.5">
              {(["LeetCode", "Codeforces", "CodeChef"] as const).map((h) => (
                <span key={h} title={h} className="grid size-8 place-items-center rounded-full border border-line bg-white ring-2 ring-subtle">
                  <svg width="15" height="15" viewBox="0 0 24 24" role="img" aria-label={h}>
                    <path d={HOST_LOGOS[h].path} fill={`#${HOST_LOGOS[h].hex}`} />
                  </svg>
                </span>
              ))}
            </span>
            <Link href="/me/profile" className="inline-flex h-8 items-center rounded-lg px-3 text-[12.5px] font-semibold transition-colors btn-primary">
              Connect
            </Link>
          </div>
        </div>
      )}
    </RailCard>
  );
}

export function LeagueRail() {
  return (
    <RailCard title="This week's league" action={<Link href="/community/friends" className={quietLink}>Friends</Link>}>
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-[#fdf3d8] text-[#b7791f] dark:bg-[#3a2e12] dark:text-[#f2c14e]">
          <Icon icon={Medal01Icon} size={18} strokeWidth={1.7} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] text-fg">
            <span className="font-semibold tabular-nums">#{league.rank}</span>
            <span className="text-fg-muted">
              {" "}
              of {league.of} in {league.name}
            </span>
          </p>
          <p className="text-[12px] text-fg-subtle">
            Top {league.promoteTop} move up · ends in {league.endsIn}
          </p>
        </div>
      </div>
      <ul className="mt-3 flex flex-col gap-2.5 border-t border-line pt-3">
        {friends.map((f) => (
          <li key={f.name} className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              style={{ "--h": f.hue } as CSSProperties}
              className="pin-tile grid size-6 shrink-0 place-items-center rounded-full text-[9.5px] font-semibold"
            >
              {f.initials}
            </span>
            <p className="min-w-0 flex-1 truncate text-[12.5px] text-fg-muted">
              <span className="font-medium text-fg">{f.name}</span> {f.activity}
            </p>
            <span className="shrink-0 text-[11.5px] tabular-nums text-fg-subtle">{f.when}</span>
          </li>
        ))}
      </ul>
    </RailCard>
  );
}

export function LiveRoomRail() {
  return (
    <RailCard title="Study room" action={<Link href="/community/rooms" className={quietLink}>All rooms</Link>}>
      <div className="flex items-center gap-3">
        <PinArt art="night" size={36} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13.5px] font-medium text-fg">{liveRoom.name}</p>
          <p className="flex items-center gap-1.5 text-[12px] text-fg-subtle">
            <span className="relative flex size-1.5">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
              <span className="relative inline-flex size-1.5 rounded-full bg-success" />
            </span>
            {liveRoom.online} studying · {liveRoom.topic}
          </p>
        </div>
        <Link
          href={liveRoom.href}
          className="inline-flex h-7 shrink-0 items-center rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg"
        >
          Join
        </Link>
      </div>
      <ul className="mt-3 flex -space-x-1.5 pl-0.5" aria-label="Who is in the room">
        {liveRoom.avatars.map((a) => (
          <li
            key={a.initials}
            style={{ "--h": a.hue } as CSSProperties}
            className="pin-tile grid size-6 place-items-center rounded-full text-[9.5px] font-semibold ring-2 ring-panel"
          >
            {a.initials}
          </li>
        ))}
        <li className="grid size-6 place-items-center rounded-full bg-subtle text-[10px] font-medium text-fg-muted ring-2 ring-panel">
          +{liveRoom.online - liveRoom.avatars.length}
        </li>
      </ul>
    </RailCard>
  );
}

export function WhatsNewRail() {
  return (
    <Link
      href={announcement.href}
      className="group flex items-center gap-3 rounded-2xl border border-dashed border-line-strong px-4 py-3 transition-colors hover:border-solid hover:bg-panel"
    >
      <PinArt art="bootcamp" size={28} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-[13px] font-medium text-fg">
          {announcement.title}
          <span className="rounded bg-accent-soft px-1 py-px text-[10px] font-semibold uppercase tracking-wide text-accent-fg">
            {announcement.label}
          </span>
        </span>
        <span className="block truncate text-[12px] text-fg-subtle">{announcement.text}</span>
      </span>
      <Icon icon={ArrowUpRight01Icon} size={15} className="shrink-0 text-fg-subtle transition-colors group-hover:text-fg" />
    </Link>
  );
}

function ProgressIcon({ art, value, id }: { art: PinArtKind; value: number; id: string }) {
  const size = 64;
  const stroke = 4;
  const r = (size - stroke) / 2 - 1;
  const c = 2 * Math.PI * r;
  const angle = (value / 100) * 2 * Math.PI - Math.PI / 2;
  const kx = size / 2 + r * Math.cos(angle);
  const ky = size / 2 + r * Math.sin(angle);
  return (
    <span className="relative grid shrink-0 place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="overflow-visible">
        <defs>
          <linearGradient id={`${id}-arc`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7dd3fc" />
            <stop offset="1" stopColor="#0090e6" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={stroke} className="stroke-fg/[0.07]" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={`url(#${id}-arc)`}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - value / 100)}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
        <circle cx={kx} cy={ky} r={3.6} strokeWidth={1.6} className="fill-white stroke-[#0090e6] drop-shadow-[0_1px_2px_rgb(0_0_0/0.25)]" />
      </svg>
      <span className="absolute inset-[7px] grid place-items-center rounded-full border border-line bg-subtle shadow-[inset_0_1px_0_rgb(255_255_255/0.05)]">
        <PinArt art={art} size={28} />
      </span>
      <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full border border-line bg-panel px-1.5 py-px text-[10.5px] font-semibold tabular-nums text-fg shadow-raised">
        {value}%
      </span>
    </span>
  );
}

function BootcampAction({ kind, label, href }: { kind: "live" | "self"; label: string; href: string }) {
  const [set, setSet] = useState(false);
  const base = "inline-flex h-8 shrink-0 items-center rounded-lg border px-3 text-[13px] font-medium transition-colors";
  if (kind === "self") {
    return (
      <Link href={href} className={cn(base, "border-transparent btn-primary")}>
        {label}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setSet((v) => !v)}
      aria-pressed={set}
      className={cn(base, set ? "border-transparent bg-success/10 text-success" : "border-line-strong bg-panel text-fg hover:bg-subtle")}
    >
      {set ? "Reminder set" : label}
    </button>
  );
}

export function Bootcamps() {
  return (
    <section aria-labelledby="bootcamps-heading">
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <h2 id="bootcamps-heading" className="text-[15px] font-semibold tracking-[-0.01em] text-fg">
          Your bootcamps
        </h2>
        <Link href="/learn/bootcamps" className={quietLink}>
          Browse all
        </Link>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {bootcamps.map((b) => (
          <li key={b.id} className="overflow-hidden rounded-2xl border border-line bg-panel">
            <Link href="/learn/bootcamps" className="block px-4 pb-5 pt-4 transition-colors hover:bg-subtle/60">
              <span className="flex items-center gap-3.5">
                <ProgressIcon art={b.art} value={b.progress} id={b.id} />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-fg">{b.title}</span>
                  <span className="block truncate text-[12.5px] text-fg-subtle">{b.mode}</span>
                </span>
                <Icon icon={ArrowRight01Icon} size={16} className="shrink-0 text-fg-subtle" />
              </span>
            </Link>
            <div className="flex items-center gap-3 border-t border-line px-4 py-3">
              <span className="min-w-0 flex-1">
                <span className="block text-[11.5px] text-fg-subtle">{b.kind === "live" ? "Next live session" : "Up next"}</span>
                <span className="block truncate text-[13px] font-medium text-fg">{b.nextTitle}</span>
                <span className="block truncate text-[12px] text-fg-subtle">{b.nextWhen}</span>
              </span>
              <BootcampAction kind={b.kind} label={b.cta} href="/learn/bootcamps" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
