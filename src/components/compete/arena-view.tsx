"use client";

import { ArrowRight01Icon, CheckmarkBadge01Icon, Clock01Icon, Location01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { ARENA_EVENTS, arenaStart, CITIES, fmtClock, fmtDay, type ArenaEvent } from "@/lib/compete/arena-data";
import { arenaStore, useArenaState, useToday } from "@/lib/compete/arena-store";
import { EmptyArt, EmptyState } from "../empty-art";
import { Segmented } from "../community/shared";
import { RoomDialog } from "../community/room-access";
import { Icon } from "../ui";
import { ApplyDialog, HostTile, StatusChip } from "./arena-shared";

const STEPS = [
  { art: "stepFind", title: "Find an event", text: "Pick a college or club near you." },
  { art: "stepApply", title: "Apply", text: "Share your program and college ID." },
  { art: "stepApproved", title: "Get approved", text: "The organisers confirm your seat, and you see it here." },
  { art: "stepCompete", title: "Show up and compete", text: "Solve on the day. Standings follow the same day." },
] as const;

export function ArenaView() {
  const today = useToday();
  const { city, applications } = useArenaState();
  const [applying, setApplying] = useState<ArenaEvent | null>(null);
  const [hosting, setHosting] = useState(false);
  const pick = city ?? "all";

  const events = ARENA_EVENTS.filter((e) => e.day >= 0 && (pick === "all" || e.city === pick)).sort((a, b) => a.day * 1440 + a.h * 60 + a.m - (b.day * 1440 + b.h * 60 + b.m));
  const past = ARENA_EVENTS.filter((e) => e.day < 0);
  const hero = events.find((e) => e.seatsLeft > 0 && !applications[e.id]) ?? events[0];
  const mine = ARENA_EVENTS.filter((e) => applications[e.id]);

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header>
        <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[32px]">Compete in person, near you</h1>
        <p className="mt-1.5 max-w-[66ch] text-[14.5px] leading-relaxed text-fg-muted">
          Offline coding contests at colleges and clubs, run the way ICPC is run. Find one, apply, and once the organisers approve you, everything for the day opens up here.
        </p>
      </header>

      {mine.length > 0 && (
        <section aria-label="Your applications" className="mt-6">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Your applications</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {mine.map((e) => (
              <li key={e.id}>
                <Link href={`/compete/icpc/${e.id}`} className="flex items-center gap-3 rounded-2xl border border-line bg-panel p-3.5 transition-colors hover:border-line-strong">
                  <HostTile name={e.host} size={40} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[14px] font-semibold text-fg">{e.title}</span>
                    <span className="block truncate text-[12.5px] text-fg-subtle">{e.host}</span>
                  </span>
                  <StatusChip status={applications[e.id].status} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {hero && (
        <section aria-label="Next event" className="mt-6 rounded-3xl border border-line bg-panel p-5 sm:p-7">
          <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_300px] md:items-center">
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-2 text-[12.5px] text-fg-muted">
                <HostTile name={hero.host} size={28} />
                <span className="font-medium">{hero.host}</span>
                <span className="rounded-md bg-subtle px-2 py-0.5 font-medium">{hero.hostKind}</span>
                <span className="rounded-md bg-accent-soft px-2 py-0.5 font-semibold text-accent-fg">Next event {pick === "all" ? "" : `in ${pick}`}</span>
              </p>
              <h2 className="mt-3 text-[30px] font-semibold leading-[1.1] tracking-[-0.04em] text-fg sm:text-[36px]">{hero.title}</h2>
              <p className="mt-2 max-w-[52ch] text-[14.5px] leading-relaxed text-fg-muted">{hero.about}</p>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-fg-subtle">
                <span className="inline-flex items-center gap-1.5"><Icon icon={Clock01Icon} size={13} /> {fmtDay(hero, today)}, {fmtClock(arenaStart(hero, today))}</span>
                <span className="inline-flex items-center gap-1.5"><Icon icon={Location01Icon} size={13} /> {hero.city}</span>
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-2.5">
                <Action e={hero} status={applications[hero.id]?.status} size="lg" onApply={() => setApplying(hero)} />
                <Link href={`/compete/icpc/${hero.id}`} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
                  Event details <Icon icon={ArrowRight01Icon} size={14} />
                </Link>
              </div>
            </div>
            <Ticket e={hero} today={today} />
          </div>
        </section>
      )}

      <section aria-label="Events" className="mt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Events near you</h2>
          <Segmented
            label="City"
            value={pick}
            onChange={(v) => arenaStore.setCity(v === "all" ? null : (v as (typeof CITIES)[number]))}
            options={[{ id: "all", label: "All" }, ...CITIES.map((c) => ({ id: c, label: c }))]}
          />
        </div>

        {events.length === 0 ? (
          <EmptyState
            art="icpc"
            title={`No events in ${pick} yet`}
            message="We add new colleges every month. Try another city, or tell us you would like an Arena at your college."
            action={<button type="button" onClick={() => setHosting(true)} className="btn-primary inline-flex h-10 items-center rounded-xl px-5 text-[14px] font-semibold active:scale-[0.98]">Bring Arena to my college</button>}
            className="py-10"
          />
        ) : (
          <ul className="mt-4 grid gap-3 md:grid-cols-2">
            {events.map((e) => (
              <EventCard key={e.id} e={e} today={today} status={applications[e.id]?.status} onApply={() => setApplying(e)} />
            ))}
          </ul>
        )}
      </section>

      <section aria-label="How it works" className="mt-12">
        <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">How it works</h2>
        <p className="mt-0.5 text-[13.5px] text-fg-muted">Four steps from finding an event to the standings.</p>
        <ol className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="relative rounded-3xl bg-subtle p-3">
              <div className="relative grid place-items-center rounded-2xl bg-panel py-3 text-fg-subtle">
                <span className="absolute left-3 top-3 grid size-6 place-items-center rounded-full bg-subtle text-[12px] font-semibold tabular-nums text-fg">{i + 1}</span>
                <EmptyArt kind={s.art} size={136} />
              </div>
              <div className="px-2 pb-2 pt-3.5">
                <p className="text-[15px] font-semibold tracking-[-0.015em] text-fg">{s.title}</p>
                <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{s.text}</p>
              </div>
              {i < STEPS.length - 1 && (
                <span aria-hidden="true" className="absolute -right-10 top-1/2 hidden w-10 -translate-y-1/2 place-items-center lg:grid">
                  <span className="grid size-7 place-items-center rounded-full bg-subtle text-fg-subtle"><Icon icon={ArrowRight01Icon} size={14} /></span>
                </span>
              )}
            </li>
          ))}
        </ol>
      </section>

      <div className="mt-12">
        <section aria-label="Past events">
          <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Past events</h2>
          <p className="mt-0.5 text-[13.5px] text-fg-muted">See how earlier rounds went, and who finished on top.</p>
          <ul className="mt-5 flex flex-col gap-3">
            {past.map((e) => (
              <li key={e.id} className="rounded-3xl border border-line bg-panel p-4 sm:p-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
                  <HostTile name={e.host} size={52} />
                  <div className="min-w-[180px] flex-1">
                    <p className="text-[16px] font-semibold tracking-[-0.015em] text-fg">{e.title}</p>
                    <p className="mt-0.5 text-[13px] text-fg-muted">{e.host} · {e.city} · {Math.abs(e.day)} days ago</p>
                    <p className="mt-0.5 text-[12.5px] text-fg-subtle">{e.problems} problems · {e.durationMin} min · {e.capacity - e.seatsLeft || e.capacity} took part</p>
                  </div>
                  <Link href={`/compete/icpc/${e.id}`} className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-line px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
                    Full standings <Icon icon={ArrowRight01Icon} size={13} />
                  </Link>
                </div>
                {e.standings && (
                  <ol className="mt-4 grid gap-2 sm:grid-cols-3" aria-label="Top three">
                    {e.standings.slice(0, 3).map((r, i) => (
                      <li key={r.name} className="flex items-center gap-3 rounded-2xl bg-subtle px-3.5 py-3">
                        <span className={cn("grid size-7 shrink-0 place-items-center rounded-full text-[12.5px] font-semibold tabular-nums", i === 0 ? "bg-accent text-on-accent" : "bg-panel text-fg-muted")}>{i + 1}</span>
                        <span className="min-w-0">
                          <span className="block truncate text-[13.5px] font-semibold text-fg">{r.name}</span>
                          <span className="block text-[12px] tabular-nums text-fg-subtle">{r.program} · {r.solved}/{e.problems} · {r.penalty} min</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                )}
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Host an Arena" className="mt-8 grid items-center gap-5 rounded-3xl bg-accent-soft/60 p-4 sm:p-5 md:grid-cols-[220px_minmax(0,1fr)_auto] md:gap-7">
          <div className="hidden place-items-center self-stretch rounded-2xl bg-panel py-3 text-fg-subtle md:grid"><EmptyArt kind="icpc" size={180} /></div>
          <div className="min-w-0 px-1 md:px-0">
            <h2 className="text-[20px] font-semibold tracking-[-0.025em] text-fg">Want an Arena at your college?</h2>
            <p className="mt-1.5 max-w-[56ch] text-[13.5px] leading-relaxed text-fg-muted">You bring the lab and the students. We help with the rest. We pick a few colleges and clubs each month.</p>
            <ul className="mt-3.5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-fg-muted">
              {["A contest in the ICPC format", "Applications and approvals in one place", "Standings published the same day"].map((t) => (
                <li key={t} className="flex items-center gap-2"><Icon icon={CheckmarkBadge01Icon} size={16} className="shrink-0 text-accent-fg" />{t}</li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={() => setHosting(true)} className="btn-primary inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl px-6 text-[14px] font-semibold active:scale-[0.98]">
            Bring Arena to my college <Icon icon={ArrowRight01Icon} size={15} />
          </button>
        </section>
      </div>

      {applying && <ApplyDialog event={applying} today={today} onClose={() => setApplying(null)} />}
      {hosting && <HostDialog onClose={() => setHosting(false)} />}
    </div>
  );
}

/** The one action on an event: apply, or the status of what you already did. */
function Action({ e, status, size = "sm", onApply }: { e: ArenaEvent; status?: "pending" | "approved" | "declined"; size?: "sm" | "lg"; onApply: () => void }) {
  if (status) return <StatusChip status={status} />;
  const full = e.seatsLeft === 0;
  return (
    <button
      type="button"
      disabled={full}
      onClick={onApply}
      className={cn("inline-flex items-center justify-center font-semibold transition-[background-color,transform] active:scale-[0.97]", size === "lg" ? "h-11 rounded-xl px-6 text-[14.5px]" : "h-8 rounded-lg px-3.5 text-[12.5px]", full ? "cursor-not-allowed border border-line text-fg-subtle" : "btn-primary")}
    >
      {full ? "Full" : "Apply"}
    </button>
  );
}

function EventCard({ e, today, status, onApply }: { e: ArenaEvent; today: Date; status?: "pending" | "approved" | "declined"; onApply: () => void }) {
  const pct = Math.round(((e.capacity - e.seatsLeft) / e.capacity) * 100);
  return (
    <li className="flex flex-col rounded-2xl border border-line bg-panel p-4 transition-colors hover:border-line-strong">
      <div className="flex items-center gap-3">
        <HostTile name={e.host} size={40} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-medium text-fg-muted">{e.host}</p>
          <p className="text-[12px] text-fg-subtle">{e.hostKind} · {e.city}</p>
        </div>
      </div>
      <Link href={`/compete/icpc/${e.id}`} className="mt-3 text-[16px] font-semibold tracking-[-0.015em] text-fg hover:text-accent-fg">{e.title}</Link>
      <p className="mt-1 text-[13px] text-fg-muted">{fmtDay(e, today)}, {fmtClock(arenaStart(e, today))}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {[`${e.problems} problems`, `${e.durationMin} min`, "Offline"].map((t) => (
          <li key={t} className="rounded-md bg-subtle px-2 py-0.5 text-[11.5px] font-medium text-fg-muted">{t}</li>
        ))}
      </ul>
      <div className="mt-4 flex items-center justify-between gap-3 pt-1">
        <div className="min-w-0">
          <p className="text-[12px] tabular-nums text-fg-muted">{e.seatsLeft === 0 ? "No seats left" : `${e.seatsLeft} of ${e.capacity} seats left`}</p>
          <div className="mt-1.5 h-1 w-24 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
            <div className={cn("h-full rounded-full", pct > 85 ? "bg-streak" : "bg-success")} style={{ width: `${pct}%` }} />
          </div>
        </div>
        <Action e={e} status={status} onApply={onApply} />
      </div>
    </li>
  );
}

function HostDialog({ onClose }: { onClose: () => void }) {
  const [done, setDone] = useState(false);
  const [college, setCollege] = useState("");
  const [city, setCity] = useState("");
  const valid = college.trim().length >= 3 && city.trim().length >= 2;
  const field = "h-10 w-full rounded-xl border border-line bg-panel px-3 text-[14px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none";
  return (
    <RoomDialog title="Bring Arena to your college" subtitle="Tell us where, and we will write back to you." onClose={onClose}>
      {done ? (
        <div className="mt-6 text-center">
          <EmptyArt kind="icpc" size={150} />
          <p className="mt-3 text-[15px] font-semibold text-fg">Thanks, we have your request</p>
          <p className="mx-auto mt-1 max-w-[36ch] text-[13px] leading-relaxed text-fg-muted">The team reviews requests every week and will write to you about next steps.</p>
          <button type="button" onClick={onClose} className="btn-primary mt-5 h-10 rounded-xl px-6 text-[14px] font-semibold">Done</button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!valid) return;
            arenaStore.requestHost();
            setDone(true);
          }}
        >
          <label className="mt-5 block">
            <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">College or club</span>
            <input value={college} onChange={(e) => setCollege(e.target.value)} placeholder="e.g. Lakeview Engineering College" className={field} />
          </label>
          <label className="mt-4 block">
            <span className="mb-2 block text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">City</span>
            <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Lucknow" className={field} />
          </label>
          <div className="mt-6 flex gap-2">
            <button type="button" onClick={onClose} className="h-10 rounded-xl border border-line px-4 text-[14px] font-medium text-fg-muted hover:bg-hover">Cancel</button>
            <button type="submit" disabled={!valid} className="btn-primary h-10 flex-1 rounded-xl text-[14px] font-semibold active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-40">Send request</button>
          </div>
        </form>
      )}
    </RoomDialog>
  );
}


/** The event as a ticket stub: the date big, then when, where and how many seats are left. */
function Ticket({ e, today }: { e: ArenaEvent; today: Date }) {
  const start = arenaStart(e, today);
  const taken = Math.round(((e.capacity - e.seatsLeft) / e.capacity) * 100);
  return (
    <aside aria-label="Event ticket" className="relative rounded-3xl bg-subtle">
      <div className="px-6 pb-5 pt-5">
        <p className="flex items-center justify-between text-[11.5px] font-semibold uppercase tracking-[0.1em] text-fg-subtle">
          <span>ICPC Arena</span>
          <span>Offline</span>
        </p>
        <div className="mt-3 flex items-end gap-4">
          <p className="text-[64px] font-semibold leading-[0.9] tabular-nums tracking-[-0.06em] text-fg">{start.getDate()}</p>
          <div className="pb-1">
            <p className="text-[13px] font-semibold uppercase tracking-[0.08em] text-accent-fg">{start.toLocaleDateString("en-US", { month: "short" })}</p>
            <p className="text-[13.5px] text-fg-muted">{start.toLocaleDateString("en-US", { weekday: "long" })}</p>
          </div>
        </div>
      </div>

      <div className="relative">
        <span aria-hidden="true" className="absolute -left-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full bg-panel" />
        <span aria-hidden="true" className="absolute -right-2.5 top-1/2 size-5 -translate-y-1/2 rounded-full bg-panel" />
        <div className="mx-5 border-t border-dashed border-line-strong" />
      </div>

      <dl className="grid grid-cols-2 gap-4 px-6 pb-5 pt-4">
        <div>
          <dt className="text-[12px] text-fg-subtle">Starts</dt>
          <dd className="mt-0.5 text-[16px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{fmtClock(start)}</dd>
        </div>
        <div>
          <dt className="text-[12px] text-fg-subtle">Length</dt>
          <dd className="mt-0.5 text-[16px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{e.durationMin} min</dd>
        </div>
        <div className="col-span-2">
          <dt className="flex items-baseline justify-between text-[12px] text-fg-subtle"><span>Seats</span><span className="tabular-nums">{e.seatsLeft === 0 ? "Full" : `${e.seatsLeft} left`}</span></dt>
          <dd className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-panel" aria-hidden="true"><div className={cn("h-full rounded-full", taken > 85 ? "bg-streak" : "bg-success")} style={{ width: `${taken}%` }} /></dd>
        </div>
      </dl>
    </aside>
  );
}
