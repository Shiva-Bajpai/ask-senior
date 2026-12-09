"use client";

import { ArrowDown01Icon, ArrowRight01Icon, CheckmarkBadge01Icon, Clock01Icon, Flag02Icon, PlayIcon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { usePopover } from "@/lib/use-popover";
import {
  CONTESTS,
  fmtCountdown,
  fmtDuration,
  fmtIn,
  fmtWhen,
  HOSTS,
  phaseOf,
  startsIn,
  times,
  type Contest,
  type Host,
  type Phase,
} from "@/lib/compete/contests-data";
import { contestsStore, useContestClock, useContestState } from "@/lib/compete/contests-store";
import { EmptyState } from "../empty-art";
import { SenLive } from "../sen-live";
import { Icon, menuItem, popoverPanel } from "../ui";
import { Segmented } from "../community/shared";
import { SenBuilder } from "../practice/sen-builder";
import { Digits, DifficultyCurve, fmtCount, HOST_COLOR, HostMark } from "./shared";

type Row = Contest & { phase: Phase };
type Tab = "upcoming" | "past" | "build";

const sub = "text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle";

export function ContestsView() {
  const { now, today, preview } = useContestClock();
  const isNew = useIsNew();
  const { registered } = useContestState();
  const [tab, setTab] = useState<Tab>("upcoming");
  const [hosts, setHosts] = useState<Host[]>([]);

  const q = preview ? `?clock=${preview}` : "";
  const href = (id: string, extra = "") => `/compete/contests/${id}${q}${extra}`;

  const rows: Row[] = useMemo(() => CONTESTS.map((c) => ({ ...c, phase: phaseOf(c, now, today) })), [now, today]);
  const upcoming = rows.filter((c) => c.phase !== "ended").sort((a, b) => times(a, today).start.getTime() - times(b, today).start.getTime());
  // Every finished round can be replayed. A new learner has played none of them, so no result is shown as theirs.
  const past = rows.filter((c) => c.phase === "ended");
  const hero = upcoming.find((c) => c.phase === "live") ?? upcoming[0];
  const pick = isNew ? upcoming.find((c) => c.id === "graphs-sprint") : upcoming.find((c) => c.host === "Ask Senior" && c.format === "Rated");

  const filter = (list: Row[]) => (hosts.length ? list.filter((c) => hosts.includes(c.host)) : list);
  const shown = filter(tab === "upcoming" ? upcoming : tab === "past" ? past : []);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[32px]">Ready for your next round</h1>
          <p className="mt-1.5 max-w-[62ch] text-[14.5px] leading-relaxed text-fg-muted">
            Every upcoming round from Ask Senior, LeetCode, Codeforces and CodeChef in one place. Sen plans your time before, keeps your pace during and explains what happened after.
          </p>
        </div>
        <Link href="/me/settings" className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
          {isNew ? "Link your accounts" : "3 platforms linked"} <Icon icon={ArrowRight01Icon} size={14} />
        </Link>
      </header>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="min-w-0">
          {hero && <Hero c={hero} now={now} today={today} going={registered.includes(hero.id)} href={href(hero.id)} planHref={`/compete/contests/${hero.id}/plan${q}`} />}

          <section aria-label="All contests" className="mt-8">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Segmented
                label="Contest list"
                value={tab}
                onChange={setTab}
                options={[
                  { id: "upcoming", label: "Upcoming", count: upcoming.length },
                  { id: "past", label: "Past", count: past.length },
                  { id: "build", label: "Build with", icon: <SenLive size={20} /> },
                ]}
              />
              <div className={cn(tab === "build" && "hidden")}><PlatformMenu value={hosts[0] ?? null} onChange={(h) => setHosts(h ? [h] : [])} /></div>
            </div>

            {tab === "build" ? (
              <div className="mt-4">
                <SenBuilder
                  label="Build your own contest"
                  title="Build your own contest"
                  blurb="Tell Sen the topics and how long you have. Sen sets the problems like a real round."
                  placeholder="e.g. 3 graph problems, 60 minutes"
                  ideas={["Mixed arrays, 45 min", "Two pointers sprint", "Hard DP, 2 hours"]}
                  steps={["Reading what you have solved", "Picking problems at your level", "Setting the clock"]}
                  prompt={(r) => `Build me a practice contest: ${r}. Give each problem points and a suggested time, like a real round.`}
                />
              </div>
            ) : shown.length === 0 ? (
              <EmptyState art="contests" title="Nothing matches" message="Try another platform, or clear the filter." className="py-10" />
            ) : (
              <ul className="mt-4 flex flex-col gap-2.5">
                {shown.map((c) => (
                  <ContestRow key={c.id} c={c} now={now} today={today} going={registered.includes(c.id)} href={href(c.id)} replayHref={href(c.id, `${q ? "&" : "?"}mode=virtual`)} played={!isNew} />
                ))}
              </ul>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4" aria-label="Contest tools">
          <CalendarCard rows={rows} today={today} registered={registered} href={href} />
          {pick && <SenPick c={pick} isNew={isNew} today={today} href={href(pick.id)} />}

          <section aria-label="Your form" className="rounded-2xl border border-line bg-panel p-4">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Your form</h2>
            {isNew ? (
              <EmptyState art="chart" size={104} className="px-0 py-3" message="Play a round and your rating, rank and trend start here." />
            ) : (
              <>
                <div className="mt-3 flex items-end justify-between">
                  <p className="text-[34px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-fg">1,412</p>
                  <span className="mb-1 inline-flex h-6 items-center rounded-full bg-success/12 px-2 text-[12px] font-semibold tabular-nums text-success">+47 in 3 rounds</span>
                </div>
                <p className="mt-1 text-[12.5px] text-fg-subtle">Ask Senior rating</p>
                <dl className="mt-4 grid grid-cols-3 gap-2">
                  {[
                    ["3", "Rounds"],
                    ["#312", "Best rank"],
                    ["3 / 4", "Best solved"],
                  ].map(([v, l]) => (
                    <div key={l} className="rounded-xl bg-subtle px-2.5 py-2">
                      <dd className="text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{v}</dd>
                      <dt className="text-[11.5px] text-fg-subtle">{l}</dt>
                    </div>
                  ))}
                </dl>
              </>
            )}
          </section>

        </aside>
      </div>
    </div>
  );
}

/** Filter the list by platform from a dropdown: All, then each platform with its logo. */
function PlatformMenu({ value, onChange }: { value: Host | null; onChange: (h: Host | null) => void }) {
  const pop = usePopover();
  const options: (Host | null)[] = [null, ...HOSTS];
  return (
    <div {...pop.rootProps} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        {...pop.triggerProps}
        className={cn("inline-flex h-9 items-center gap-2 rounded-xl border bg-panel px-3 text-[13.5px] font-medium transition-colors hover:border-line-strong", value ? "border-accent text-accent-fg" : "border-line text-fg-muted")}
      >
        <span className="text-fg-subtle">Platform</span>
        <span className={value ? "text-accent-fg" : "text-fg"}>{value ?? "All"}</span>
        <Icon icon={ArrowDown01Icon} size={14} className={cn("text-fg-subtle transition-transform", pop.open && "rotate-180")} />
      </button>
      {pop.open && (
        <div {...pop.panelProps} role="menu" aria-label="Platform" className={cn(popoverPanel, "right-0 top-full mt-1.5 w-[210px] origin-top-right")}>
          {options.map((h) => (
            <button
              key={h ?? "all"}
              type="button"
              role="menuitemradio"
              aria-checked={value === h}
              onClick={() => {
                onChange(h);
                pop.close();
              }}
              className={cn(menuItem, "h-9 justify-between", value === h && "bg-hover text-fg")}
            >
              <span className="flex items-center gap-2.5">
                {h ? <HostMark host={h} size={22} /> : <span className="grid size-[22px] place-items-center rounded-md bg-subtle text-fg-subtle"><Icon icon={Flag02Icon} size={12} /></span>}
                {h ?? "All platforms"}
              </span>
              {value === h && <Icon icon={Tick02Icon} size={14} strokeWidth={2.4} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Hero({ c, now, today, going, href, planHref }: { c: Row; now: Date; today: Date; going: boolean; href: string; planHref: string }) {
  const { start, end } = times(c, today);
  const live = c.phase === "live";
  const elapsed = Math.min(1, Math.max(0, (now.getTime() - start.getTime()) / (end.getTime() - start.getTime())));
  const left = fmtCountdown(end.getTime() - now.getTime());
  const own = c.host === "Ask Senior";
  // The problem where the most people drop off: where Sen says to protect your time.

  return (
    <section aria-label={live ? "Live now" : "Next up"} className="rounded-3xl border border-line bg-panel p-5 sm:p-6">
      <div className="flex flex-wrap items-center gap-2 text-[12.5px]">
        <HostMark host={c.host} size={28} />
        <span className="font-medium text-fg-muted">{c.host}</span>
        <span className="text-fg-subtle">·</span>
        <span className="rounded-md bg-subtle px-2 py-0.5 font-medium text-fg-muted">{c.format}</span>
        {live ? (
          <span className="ml-auto inline-flex h-6 items-center gap-1.5 rounded-full bg-success/12 px-2.5 text-[12px] font-semibold text-success">
            <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-success" /></span> Live now
          </span>
        ) : (
          <span className="ml-auto inline-flex h-6 items-center rounded-full bg-accent-soft px-2.5 text-[12px] font-semibold text-accent-fg">Next up</span>
        )}
      </div>

      <div className="mt-4 grid gap-5 md:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex min-w-0 flex-col">
          <h2 className="text-[30px] font-semibold leading-[1.1] tracking-[-0.04em] text-fg sm:text-[34px]">{c.name}</h2>
          <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-fg-muted">{c.blurb}</p>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-fg-subtle">
            <span className="inline-flex items-center gap-1.5"><Icon icon={Clock01Icon} size={13} /> {fmtWhen(c, today)} · {fmtDuration(c.durationMin)}</span>
            <span className="inline-flex items-center gap-1.5"><Icon icon={UserGroupIcon} size={13} /> <span className="tabular-nums">{fmtCount(c.registered)}</span> registered</span>
          </p>
          <div className="mt-auto pt-5">
            {live ? (
              <div>
                <div className="flex items-baseline justify-between text-[13px]">
                  <span className="font-medium text-fg">{left.h > 0 ? `${left.h}h ${String(left.m).padStart(2, "0")}m` : `${left.m}m ${String(left.s).padStart(2, "0")}s`} left</span>
                  <span className="tabular-nums text-fg-subtle">{Math.round(elapsed * 100)}% of the round</span>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-accent/15" role="progressbar" aria-valuenow={Math.round(elapsed * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="Round progress">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-1000 ease-linear" style={{ width: `${elapsed * 100}%` }} />
                </div>
              </div>
            ) : (
              <Digits ms={startsIn(c, now, today)} size="md" />
            )}
          </div>
        </div>

        <aside aria-label="Round at a glance" className="flex flex-col justify-center">
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">How it gets harder</p>
          <DifficultyCurve problems={c.problems} className="mt-3" />
        </aside>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <Link href={href} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
          Round details <Icon icon={ArrowRight01Icon} size={14} />
        </Link>
        <div className="flex flex-wrap items-center gap-2.5">
          <Link href={live ? href : planHref} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line pl-3 pr-4 text-[14px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
            <SenLive size={26} /> {live ? "Pace with Sen" : "Plan with Sen"}
          </Link>
          {live ? (
            <Link href={href} className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-6 text-[14.5px] font-semibold active:scale-[0.98]">
              {own ? "Enter the arena" : "Open with Sen"} <Icon icon={ArrowRight01Icon} size={16} />
            </Link>
          ) : (
            <RegisterButton id={c.id} going={going} size="lg" />
          )}
        </div>
      </div>
    </section>
  );
}

/** One call to action for every round: Register, then a green Registered once you are in. */
export function RegisterButton({ id, going, size = "sm" }: { id: string; going: boolean; size?: "sm" | "lg" }) {
  const dim = size === "lg" ? "h-11 rounded-xl px-6 text-[14.5px]" : "h-8 rounded-lg px-3.5 text-[12.5px]";
  return (
    <button
      type="button"
      aria-pressed={going}
      onClick={() => contestsStore.toggleRegistered(id)}
      className={cn("inline-flex items-center justify-center gap-1.5 font-semibold transition-[background-color,filter,transform] active:scale-[0.97]", dim, going ? "bg-success text-white hover:brightness-95" : "btn-primary")}
    >
      {going && <Icon icon={CheckmarkBadge01Icon} size={size === "lg" ? 18 : 15} />}
      {going ? "Registered" : "Register"}
    </button>
  );
}

/**
 * A month calendar for the sidebar. Days with a round are tinted in that platform's color, hover a day to see its rounds
 * in a popup on hover. Past rounds show too, so you can look back.
 */
function CalendarCard({ rows, today, registered, href }: { rows: Row[]; today: Date; registered: string[]; href: (id: string) => string }) {
  const [month, setMonth] = useState(0);
  const key = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
  const todayKey = key(today);
  const router = useRouter();

  const first = new Date(today.getFullYear(), today.getMonth() + month, 1);
  const offset = (first.getDay() + 6) % 7;
  const count = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const byDay = new Map<string, Row[]>();
  rows.forEach((c) => {
    const k = key(times(c, today).start);
    byDay.set(k, [...(byDay.get(k) ?? []), c]);
  });

  return (
    <section aria-label="Calendar" className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{first.toLocaleDateString("en-US", { month: "long" })} <span className="font-medium text-fg-subtle">{first.getFullYear()}</span></h2>
        <div className="flex gap-1">
          <button type="button" aria-label="Previous month" onClick={() => setMonth((m) => m - 1)} className="grid size-7 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-hover hover:text-fg"><Icon icon={ArrowRight01Icon} size={14} className="rotate-180" /></button>
          <button type="button" aria-label="Next month" onClick={() => setMonth((m) => m + 1)} className="grid size-7 place-items-center rounded-lg text-fg-muted transition-colors hover:bg-hover hover:text-fg"><Icon icon={ArrowRight01Icon} size={14} /></button>
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1 text-center">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="pb-0.5 text-[10.5px] font-medium text-fg-subtle">{d}</span>
        ))}
        {Array.from({ length: offset }, (_, i) => <span key={`o${i}`} />)}
        {Array.from({ length: count }, (_, i) => {
          const date = new Date(first.getFullYear(), first.getMonth(), i + 1);
          const k = key(date);
          const items = byDay.get(k) ?? [];
          const isToday = k === todayKey;
          const right = (offset + i) % 7 >= 4;
          return (
            <button
              key={k}
              type="button"
              onClick={() => items[0] && router.push(href(items[0].id))}
              aria-label={`${date.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })}${items.length ? `, ${items.length} ${items.length === 1 ? "round" : "rounds"}` : ""}`}
              style={items.length ? { background: `color-mix(in oklab, ${HOST_COLOR[items[0].host]} 20%, transparent)` } : undefined}
              className={cn(
                "group relative grid h-9 place-items-center rounded-lg text-[12.5px] tabular-nums transition-colors hover:bg-hover",
                items.length ? "font-semibold text-fg" : "text-fg-muted",
                isToday && "font-semibold text-accent-fg ring-1 ring-inset ring-accent/50",
              )}
            >
              {i + 1}
              {items.length > 1 && <span className="absolute right-0.5 top-0.5 grid size-3.5 place-items-center rounded-full bg-panel text-[9px] font-bold text-fg">{items.length}</span>}
              {items.length > 0 && (
                <span role="tooltip" className={cn("pointer-events-none absolute bottom-full z-30 mb-2 hidden w-max max-w-[230px] flex-col gap-2 rounded-xl border border-line bg-elevated p-2.5 text-left shadow-pop group-hover:flex group-focus-visible:flex", right ? "right-0" : "left-0")}>
                  {[...items].sort((a, b) => a.h * 60 + a.m - (b.h * 60 + b.m)).map((c) => (
                    <span key={c.id} className="flex items-center gap-2.5">
                      <HostMark host={c.host} size={24} />
                      <span className="min-w-0">
                        <span className="block truncate text-[12.5px] font-semibold leading-tight text-fg">{c.name}</span>
                        <span className="block text-[11.5px] font-normal tabular-nums text-fg-subtle">{times(c, today).start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })} · {fmtDuration(c.durationMin)}</span>
                      </span>
                      {registered.includes(c.id) && <Icon icon={CheckmarkBadge01Icon} size={14} className="shrink-0 text-success" />}
                    </span>
                  ))}
                </span>
              )}
            </button>
          );
        })}
      </div>

    </section>
  );
}

function ContestRow({ c, now, today, going, href, replayHref, played }: { c: Row; now: Date; today: Date; going: boolean; href: string; replayHref: string; played: boolean }) {
  const live = c.phase === "live";
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-3 rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-line-strong">
      <HostMark host={c.host} size={44} />
      <div className="min-w-[200px] flex-1">
        <Link href={href} className="block truncate text-[15px] font-semibold tracking-[-0.01em] text-fg hover:text-accent-fg">{c.name}</Link>
        <p className="mt-0.5 text-[12.5px] text-fg-subtle">
          {fmtWhen(c, today)} · {fmtDuration(c.durationMin)} · {c.format}
          {c.phase !== "ended" && <> · <span className="tabular-nums">{fmtCount(c.registered)}</span> going</>}
        </p>
        <ul className="mt-2 flex flex-wrap gap-1.5">
          {c.topics.slice(0, 3).map((t) => (
            <li key={t} className="rounded-md bg-subtle px-2 py-0.5 text-[11.5px] font-medium text-fg-muted">{t}</li>
          ))}
        </ul>
      </div>

      {c.phase === "ended" ? (
        <div className="flex flex-wrap items-center gap-3">
          {played && c.result && (
            <>
              <div className="text-right">
                <p className="text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-fg">#{fmtCount(c.result.rank)}<span className="ml-1 text-[12px] font-normal text-fg-subtle">of {fmtCount(c.result.of)}</span></p>
                <p className="text-[12px] text-fg-subtle">{c.result.solved} of {c.problems.length} solved</p>
              </div>
              {c.result.delta !== null && (
                <span className={cn("inline-flex h-6 items-center rounded-full px-2 text-[12px] font-semibold tabular-nums", c.result.delta >= 0 ? "bg-success/12 text-success" : "bg-danger/12 text-danger")}>{c.result.delta >= 0 ? "+" : ""}{c.result.delta}</span>
              )}
              <Link href={href} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line pl-2 pr-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"><SenLive size={20} /> Debrief</Link>
            </>
          )}
          <Link href={replayHref} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg"><Icon icon={PlayIcon} size={12} /> Replay</Link>
        </div>
      ) : (
        <div className="flex items-center gap-3">
          <span className={cn("text-[12.5px] tabular-nums", live ? "font-semibold text-success" : "text-fg-subtle")}>{live ? "Live now" : `in ${fmtIn(startsIn(c, now, today))}`}</span>
          {live ? (
            <Link href={href} className="btn-primary inline-flex h-8 items-center rounded-lg px-3.5 text-[12.5px] font-semibold active:scale-[0.97]">Enter</Link>
          ) : (
            <RegisterButton id={c.id} going={going} />
          )}
        </div>
      )}
    </li>
  );
}

function SenPick({ c, isNew, today, href }: { c: Row; isNew: boolean; today: Date; href: string }) {
  return (
    <section aria-label="Sen's pick" className="rounded-2xl border border-line bg-panel p-4">
      <div className="flex items-start gap-3">
        <SenLive size={40} />
        <div className="min-w-0 flex-1">
          <p className={sub}>Sen&apos;s pick for you</p>
          <h2 className="mt-1 text-[15px] font-semibold tracking-[-0.01em] text-fg">{c.name}</h2>
          <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">
            {isNew
              ? "A friendly first round. It is unrated, short, and every problem is one you can build up to. No pressure on a rating."
              : "Hashing and two pointers are your strongest topics, and this round fits the 90 minutes you usually hold focus for."}
          </p>
          <p className="mt-2 text-[12.5px] text-fg-subtle">{fmtWhen(c, today)} · {fmtDuration(c.durationMin)}</p>
          <Link href={href} className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-subtle px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
            See the round <Icon icon={ArrowRight01Icon} size={12} />
          </Link>
        </div>
      </div>
    </section>
  );
}
