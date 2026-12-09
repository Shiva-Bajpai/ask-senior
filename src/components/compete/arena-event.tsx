"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Calendar03Icon, CheckmarkBadge01Icon, Clock01Icon, Link01Icon, LockIcon, Location01Icon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { ARENA_BY_ID, arenaSchedule, arenaStage, arenaStart, fmtClock, fmtDay, type ArenaEvent } from "@/lib/compete/arena-data";
import { arenaStore, useArenaEvent } from "@/lib/compete/arena-store";
import { currentUser } from "@/lib/user";
import { EmptyArt } from "../empty-art";
import { SenLive } from "../sen-live";
import { useShell } from "../shell/shell-context";
import { Icon } from "../ui";
import { ApplyDialog, HostTile, StandingsTable, StatusChip } from "./arena-shared";
import { Digits } from "./shared";

const label = "text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle";
const ghost = "inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg";

const FAQ = [
  { q: "Do I need my own laptop?", a: "Bring yours if you can. Lab machines may be available if you ask at check-in, but setups are limited." },
  { q: "Which languages can I use?", a: "C++, Java and Python." },
  { q: "What if I arrive late?", a: "The clock starts for everyone at the same time, so a late start costs you contest time. Aim to check in before it closes." },
  { q: "Can I take part as a team?", a: "This event is individual. Team rounds come later." },
];

const ics = (d: Date) => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}T${String(d.getHours()).padStart(2, "0")}${String(d.getMinutes()).padStart(2, "0")}00`;

export function ArenaEventView({ id }: { id: string }) {
  const e = ARENA_BY_ID[id];
  const { now, today, status, application, preview } = useArenaEvent(e);
  const { askSenior } = useShell();
  const [applying, setApplying] = useState(false);
  const [copied, setCopied] = useState(false);
  const stage = arenaStage(e, now, today);
  const past = e.day < 0 || stage === "ended";
  const approved = status === "approved";
  const start = arenaStart(e, today);
  const end = new Date(start.getTime() + e.durationMin * 60_000);
  const schedule = arenaSchedule(e, today, approved);
  const full = e.seatsLeft === 0;
  const taken = Math.round(((e.capacity - e.seatsLeft) / e.capacity) * 100);
  const passCode = `ARENA-${e.id.slice(0, 3).toUpperCase()}-${(application?.rollNo ?? "0000").replace(/\W/g, "").slice(-4).toUpperCase().padStart(4, "0")}`;
  const where = `${e.venue}, ${e.host}, ${e.city}`;

  const addToCalendar = () => {
    const body = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Ask Senior//ICPC Arena//EN", "BEGIN:VEVENT", `UID:${e.id}@asksenior`, `DTSTAMP:${ics(new Date())}`, `DTSTART:${ics(start)}`, `DTEND:${ics(end)}`, `SUMMARY:${e.title}`, `LOCATION:${approved ? where : e.city}`, `DESCRIPTION:${e.problems} problems in ${e.durationMin} minutes. ${e.ranking}`, "END:VEVENT", "END:VCALENDAR"].join("\r\n");
    const url = URL.createObjectURL(new Blob([body], { type: "text/calendar" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${e.id}.ics`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const share = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin + window.location.pathname);
    } catch {
      /* the address bar still has the link */
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const facts: [typeof Clock01Icon, string, string][] = [
    [Calendar03Icon, "Date", fmtDay(e, today)],
    [Clock01Icon, "Starts", fmtClock(start)],
    [UserGroupIcon, "Format", `${e.problems} problems, ${e.durationMin} min`],
    [Location01Icon, "City", e.city],
  ];

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href="/compete/icpc" className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Back to events
      </Link>

      <header className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <HostTile name={e.host} size={60} />
          <div className="min-w-0">
            <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[32px]">{e.title}</h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-fg-muted">
              <span>{e.host}</span>
              <span className="text-fg-subtle">·</span>
              <span>{e.hostKind}</span>
              <span className="text-fg-subtle">·</span>
              <span className="rounded-md bg-subtle px-2 py-0.5 text-[12px] font-medium">Offline</span>
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {status !== "none" && !past && <StatusChip status={status} />}
          {!past && (
            <button type="button" onClick={addToCalendar} className={ghost}>
              <Icon icon={Calendar03Icon} size={15} /> Add to calendar
            </button>
          )}
          <button type="button" onClick={share} className={ghost}>
            <Icon icon={copied ? Tick02Icon : Link01Icon} size={15} strokeWidth={copied ? 2.6 : 1.6} /> {copied ? "Link copied" : "Share"}
          </button>
        </div>
      </header>

      <ul className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4" aria-label="At a glance">
        {facts.map(([ic, k, v]) => (
          <li key={k} className="flex items-center gap-3 rounded-2xl bg-subtle px-4 py-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-panel text-fg-muted"><Icon icon={ic} size={17} /></span>
            <span className="min-w-0">
              <span className="block text-[12px] text-fg-subtle">{k}</span>
              <span className="block truncate text-[14px] font-semibold tracking-[-0.01em] text-fg">{v}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-6">
          <section aria-label="Your place" className="rounded-3xl border border-line bg-panel p-5 sm:p-7">
            {past ? (
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_200px] md:items-center">
                <div>
                  <p className={label}>Official results</p>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.035em] text-fg">The event is over</h2>
                  <p className="mt-1.5 max-w-[50ch] text-[14.5px] leading-relaxed text-fg-muted">{e.about}</p>
                </div>
                <div className="hidden justify-self-center text-fg-subtle md:block"><EmptyArt kind="contests" size={190} /></div>
              </div>
            ) : status === "none" ? (
              <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                <div>
                  <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-success">
                    <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-success" /></span> Applications are open
                  </p>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.035em] text-fg">{e.about.split(".")[0]}.</h2>
                  <p className="mt-1.5 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted">{e.about.split(".").slice(1).join(".").trim() || e.eligibility}</p>
                  <div className="mt-4 max-w-[320px]">
                    <div className="flex items-baseline justify-between text-[12.5px] tabular-nums"><span className="text-fg-muted">{full ? "No seats left" : `${e.seatsLeft} of ${e.capacity} seats left`}</span><span className="text-fg-subtle">{taken}% taken</span></div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true"><div className={cn("h-full rounded-full", taken > 85 ? "bg-streak" : "bg-success")} style={{ width: `${taken}%` }} /></div>
                  </div>
                  <button type="button" disabled={full} onClick={() => setApplying(true)} className="btn-primary mt-5 inline-flex h-11 items-center rounded-xl px-7 text-[14.5px] font-semibold active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40">{full ? "Full" : "Apply for this event"}</button>
                </div>
                <div className="rounded-2xl bg-subtle p-4"><p className={cn(label, "mb-3")}>Starts in</p><Digits ms={start.getTime() - now.getTime()} size="md" /></div>
              </div>
            ) : status === "pending" ? (
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_210px] md:items-start">
                <div>
                  <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-streak">
                    <span className="relative flex size-1.5"><span className="absolute inline-flex size-full animate-ping rounded-full bg-streak opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex size-1.5 rounded-full bg-streak" /></span> Waiting for approval
                  </p>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.035em] text-fg">Your application is with the organisers</h2>
                  <p className="mt-1.5 max-w-[54ch] text-[14.5px] leading-relaxed text-fg-muted">They check every application. When yours is approved, your pass and the venue appear on this page. There is nothing else to do.</p>

                  <ol className="relative mt-6 flex flex-col gap-5" aria-label="Where your application is">
                    <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-px bg-line-strong" />
                    {[
                      { t: "Applied", d: application ? new Date(application.at).toLocaleString("en-US", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }) : "Just now", s: "done" },
                      { t: "Organisers review", d: "We will tell you here the moment they decide", s: "now" },
                      { t: "Approved", d: "Your pass, the venue and check-in details unlock", s: "next" },
                      { t: "Event day", d: `${fmtDay(e, today)}, ${fmtClock(start)}`, s: "next" },
                    ].map((x) => (
                      <li key={x.t} className="relative flex items-start gap-4">
                        <span className={cn("relative z-10 grid size-6 shrink-0 place-items-center rounded-full", x.s === "done" ? "bg-success text-white" : x.s === "now" ? "bg-streak/20 ring-2 ring-streak" : "bg-panel ring-1 ring-line-strong")}>
                          {x.s === "done" ? <Icon icon={Tick02Icon} size={12} strokeWidth={3.4} /> : x.s === "now" ? <span className="size-2 rounded-full bg-streak" /> : null}
                        </span>
                        <span className="min-w-0 pt-px">
                          <span className={cn("block text-[14.5px] font-semibold tracking-[-0.01em]", x.s === "next" ? "text-fg-muted" : "text-fg")}>{x.t}</span>
                          <span className="block text-[13px] text-fg-subtle">{x.d}</span>
                        </span>
                      </li>
                    ))}
                  </ol>

                  {application && (
                    <dl className="mt-6 grid grid-cols-3 gap-2.5">
                      {[["Program", application.program], ["Year", application.year], ["College ID", application.rollNo]].map(([k, v]) => (
                        <div key={k} className="rounded-xl bg-subtle px-3.5 py-2.5"><dt className="text-[12px] text-fg-subtle">{k}</dt><dd className="truncate text-[14px] font-semibold text-fg">{v}</dd></div>
                      ))}
                    </dl>
                  )}
                  <div className="mt-5 flex flex-wrap gap-2">
                    <button type="button" onClick={() => askSenior(`I applied to "${e.title}". Help me prepare while I wait: ${e.problems} problems in ${e.durationMin} minutes, ICPC style.`)} className={cn(ghost, "pl-2.5")}><SenLive size={22} /> Prepare with Sen while you wait</button>
                    <button type="button" onClick={() => arenaStore.withdraw(e.id)} className="inline-flex h-9 items-center rounded-xl px-3.5 text-[13px] font-medium text-fg-subtle transition-colors hover:bg-hover hover:text-fg">Withdraw application</button>
                  </div>
                </div>
                <div className="hidden justify-self-center text-fg-subtle md:block"><EmptyArt kind="waiting" size={210} /></div>
              </div>
            ) : status === "approved" ? (
              <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_240px] md:items-center">
                <div>
                  <p className={cn(label, "text-success")}>You&apos;re in</p>
                  <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.035em] text-fg">{stage === "contest" ? "The contest is on" : stage === "checkin" ? "Check-in is open" : "See you on the day"}</h2>
                  <p className="mt-1.5 max-w-[50ch] text-[14.5px] leading-relaxed text-fg-muted">{fmtDay(e, today)}, {fmtClock(start)} at {e.venue}. Bring your laptop and college ID, and show this pass at the door.</p>
                  {stage === "upcoming" && <div className="mt-5"><Digits ms={start.getTime() - now.getTime()} size="md" /></div>}
                </div>
                <div className="rounded-2xl bg-subtle p-4 text-center">
                  <p className={label}>Your pass</p>
                  <div className="mx-auto mt-3 grid size-20 place-items-center rounded-xl bg-panel text-success"><Icon icon={CheckmarkBadge01Icon} size={34} /></div>
                  <p className="mt-3 text-[15px] font-semibold tabular-nums tracking-[0.04em] text-fg">{passCode}</p>
                  <p className="mt-0.5 text-[12px] text-fg-subtle">{currentUser.name}</p>
                </div>
              </div>
            ) : (
              <>
                <p className={cn(label, "text-danger")}>Not this time</p>
                <h2 className="mt-2 text-[26px] font-semibold tracking-[-0.035em] text-fg">The organisers could not offer you a seat</h2>
                <p className="mt-1.5 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted">Seats are limited. There are more events coming up, and you can apply to any of them.</p>
                <Link href="/compete/icpc" className="btn-primary mt-5 inline-flex h-11 items-center gap-2 rounded-xl px-6 text-[14.5px] font-semibold active:scale-[0.98]">See other events <Icon icon={ArrowRight01Icon} size={16} /></Link>
              </>
            )}
          </section>

          {past && e.standings && (
            <section aria-label="Standings" className="rounded-2xl border border-line bg-panel p-5">
              <p className={label}>Final leaderboard</p>
              <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.025em] text-fg">Campus standings</h2>
              <p className="mt-0.5 text-[13px] text-fg-muted">Ranked by solved problems, then penalty time.</p>
              <div className="mt-4"><StandingsTable rows={e.standings} problems={e.problems} you={status === "approved" ? currentUser.name : undefined} /></div>
            </section>
          )}

          {!past && (
            <section aria-label="On the day" className="rounded-2xl border border-line bg-panel p-5 sm:p-6">
              <p className={label}>Event schedule</p>
              <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.025em] text-fg">On the day</h2>
              <ol className="relative mt-5 flex flex-col gap-6">
                <span aria-hidden="true" className="absolute bottom-4 left-[93px] top-4 w-px bg-line-strong" />
                {schedule.map((s) => {
                  // The event is not over in this block, so only check-in can already be behind you.
                  const done = s.key === "checkin" && stage === "contest";
                  const live = (s.key === "checkin" && stage === "checkin") || (s.key === "contest" && stage === "contest");
                  const locked = s.key === "checkin" && !approved;
                  return (
                    <li key={s.key} className="relative flex items-start gap-4">
                      <span className="w-[72px] shrink-0 pt-px text-right text-[14px] font-semibold tabular-nums text-fg">{fmtClock(s.at)}</span>
                      <span className={cn("relative z-10 mt-0.5 grid size-[14px] shrink-0 place-items-center rounded-full", done ? "bg-success text-white" : live ? "bg-accent ring-4 ring-accent/20" : "bg-panel ring-2 ring-line-strong")}>
                        {done && <Icon icon={Tick02Icon} size={9} strokeWidth={4} />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 text-[15px] font-semibold tracking-[-0.01em] text-fg">
                          {s.title}
                          <span className="rounded-md bg-subtle px-2 py-0.5 text-[11.5px] font-medium text-fg-muted">{s.tag}</span>
                          {live && <span className="rounded-full bg-accent px-2 py-0.5 text-[10.5px] font-semibold uppercase tracking-[0.04em] text-on-accent">Now</span>}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[13px] leading-relaxed text-fg-muted">{locked && <Icon icon={LockIcon} size={12} className="shrink-0 text-fg-subtle" />}{s.text}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            </section>
          )}

          <section aria-label="Competition format" className="rounded-2xl border border-line bg-panel p-5">
            <p className={label}>For participants</p>
            <h2 className="mt-1 text-[19px] font-semibold tracking-[-0.025em] text-fg">Competition format</h2>
            <dl className="mt-4 grid gap-3 sm:grid-cols-2">
              {[
                ["Eligibility", e.eligibility],
                ["Ranking", e.ranking],
                ["Problems", `${e.problems} coding problems in ${e.durationMin} minutes.`],
                ["Format", "Individual, offline, on a lab machine or your own laptop."],
              ].map(([k, v]) => (
                <div key={k} className="rounded-2xl bg-subtle p-4">
                  <dt className="text-[13.5px] font-semibold text-fg">{k}</dt>
                  <dd className="mt-1 text-[13px] leading-relaxed text-fg-muted">{v}</dd>
                </div>
              ))}
            </dl>
          </section>

          {!past && (
            <section aria-label="Questions" className="rounded-2xl border border-line bg-panel p-5">
              <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Questions</h2>
              <div className="mt-3 flex flex-col gap-1.5">
                {FAQ.map((f) => (
                  <details key={f.q} className="group rounded-2xl bg-subtle px-4 py-3 open:bg-subtle">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[14px] font-medium text-fg [&::-webkit-details-marker]:hidden">
                      {f.q}
                      <Icon icon={ArrowRight01Icon} size={14} className="shrink-0 text-fg-subtle transition-transform group-open:rotate-90" />
                    </summary>
                    <p className="mt-2 text-[13px] leading-relaxed text-fg-muted">{f.a}</p>
                  </details>
                ))}
              </div>
            </section>
          )}
        </div>

        <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start" aria-label="Event details">
          <section className="rounded-2xl border border-line bg-panel p-4">
            <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Where</h2>
            {approved || past ? (
              <>
                <p className="mt-2 text-[15px] font-semibold tracking-[-0.01em] text-fg">{e.venue}</p>
                <p className="text-[13px] text-fg-muted">{e.host}, {e.city}</p>
                {!past && (
                  <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(where)}`} target="_blank" rel="noopener noreferrer" className={cn(ghost, "mt-3")}>
                    <Icon icon={Location01Icon} size={15} /> Open in Maps
                  </a>
                )}
              </>
            ) : (
              <div className="mt-2 flex items-start gap-3 rounded-xl bg-subtle px-3.5 py-3">
                <Icon icon={LockIcon} size={16} className="mt-0.5 shrink-0 text-fg-subtle" />
                <p className="text-[13px] leading-relaxed text-fg-muted">The room and directions are shared once the organisers approve you. For now: {e.host}, {e.city}.</p>
              </div>
            )}
          </section>

          {approved && !past && (
            <section className="rounded-2xl border border-line bg-panel p-4">
              <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Bring with you</h2>
              <ul className="mt-3 flex flex-col gap-2">
                {e.bring.map((b) => (
                  <li key={b} className="flex items-start gap-2.5 text-[13.5px] text-fg-muted"><Icon icon={Tick02Icon} size={14} strokeWidth={2.6} className="mt-0.5 shrink-0 text-success" />{b}</li>
                ))}
              </ul>
              <p className="mt-3 border-t border-line pt-3 text-[12.5px] text-fg-subtle">Questions? Write to <span className="font-medium text-fg-muted">{e.contact}</span></p>
            </section>
          )}

          {!past && (
            <section className="rounded-2xl border border-line bg-panel p-4">
              <div className="flex items-start gap-3">
                <SenLive size={36} />
                <div className="min-w-0 flex-1">
                  <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">Prepare with Sen</h2>
                  <p className="mt-1 text-[13px] leading-relaxed text-fg-muted">{e.problems} problems in {e.durationMin} minutes is a different pace from solving at your desk. Sen can set you a mock round in the same format.</p>
                  <button type="button" onClick={() => askSenior(`Set me a mock round for "${e.title}": ${e.problems} problems in ${e.durationMin} minutes, ICPC style, ranked by solved then penalty.`)} className="mt-3 inline-flex h-8 items-center gap-1.5 rounded-lg bg-subtle px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                    Set me a mock round <Icon icon={ArrowRight01Icon} size={12} />
                  </button>
                </div>
              </div>
            </section>
          )}
          {preview.as || preview.stage ? <p className="px-1 text-[12px] text-fg-subtle">Previewing: {[preview.as && `status ${preview.as}`, preview.stage && `stage ${preview.stage}`].filter(Boolean).join(", ")}</p> : null}
        </aside>
      </div>

      {applying && <ApplyDialog event={e as ArenaEvent} today={today} onClose={() => setApplying(false)} />}
    </div>
  );
}
