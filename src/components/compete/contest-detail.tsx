"use client";

import { ArrowLeft01Icon, Clock01Icon, Link01Icon, LockIcon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useIsNew } from "@/lib/home-state";
import { CONTEST_BY_ID, fmtDuration, fmtWhen, phaseOf, startsIn, times, type Contest } from "@/lib/compete/contests-data";
import { useContestClock, useContestState } from "@/lib/compete/contests-store";
import { Icon } from "../ui";
import { Arena } from "./contest-arena";
import { Results } from "./contest-results";
import { RegisterButton } from "./contests-view";
import { PlanSummary } from "./contest-plan";
import { Digits, fmtCount, HostMark } from "./shared";

export function ContestDetail({ id }: { id: string }) {
  const c = CONTEST_BY_ID[id];
  const { now, today, preview } = useContestClock(id);
  const params = useSearchParams();
  const virtual = params.get("mode") === "virtual";
  const phase = phaseOf(c, now, today);
  const view = virtual ? "arena" : phase === "upcoming" ? "lobby" : phase === "live" ? "arena" : "results";
  const q = preview ? `?clock=${preview}` : "";
  const own = c.host === "Ask Senior";

  return (
    <div className="mx-auto w-full max-w-[1240px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <Link href={`/compete/contests${q}`} className="inline-flex items-center gap-1.5 text-[13px] font-medium text-fg-subtle transition-colors hover:text-fg">
        <Icon icon={ArrowLeft01Icon} size={14} /> Contests
      </Link>

      <header className="mt-3 flex flex-wrap items-center justify-between gap-4">
        <div className="flex min-w-0 items-center gap-4">
          <HostMark host={c.host} size={52} />
          <div className="min-w-0">
            <h1 className="truncate text-[26px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[30px]">{c.name}{virtual && <span className="ml-2 align-middle text-[13px] font-semibold tracking-normal text-accent-fg">Virtual</span>}</h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13.5px] text-fg-muted">
              <span>{c.host}</span>
              <span className="text-fg-subtle">·</span>
              <span>{virtual ? "Unrated replay" : c.format}</span>
              <span className="text-fg-subtle">·</span>
              <span className="inline-flex items-center gap-1"><Icon icon={Clock01Icon} size={13} /> {fmtDuration(c.durationMin)}</span>
              <span className="text-fg-subtle">·</span>
              <span>{c.problems.length} problems</span>
            </p>
          </div>
        </div>
        {!own && c.url && (
          <a href={c.url} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
            Open on {c.host} <Icon icon={Link01Icon} size={14} />
          </a>
        )}
      </header>

      {view === "lobby" && <Lobby c={c} now={now} today={today} q={q} />}
      {view === "arena" && <Arena c={c} now={now} today={today} virtual={virtual} own={own} />}
      {view === "results" && <ResultsGate c={c} preview={preview} />}
    </div>
  );
}

function ResultsGate({ c, preview }: { c: Contest; preview: string | null }) {
  const isNew = useIsNew();
  return <Results c={c} played={!isNew && (!!c.result || !!preview)} />;
}

const label = "text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle";

function Lobby({ c, now, today, q }: { c: Contest; now: Date; today: Date; q: string }) {
  const { registered } = useContestState();
  const going = registered.includes(c.id);
  const left = startsIn(c, now, today);

  return (
    <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-w-0 flex-col gap-6">
        <section aria-label="Countdown" className="rounded-3xl border border-line bg-panel p-5 sm:p-7">
          <p className={label}>Starts {fmtWhen(c, today).toLowerCase()}</p>
          <div className="mt-4"><Digits ms={left} /></div>
          <p className="mt-4 max-w-[56ch] text-[14.5px] leading-relaxed text-fg-muted">{c.blurb}</p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <RegisterButton id={c.id} going={going} size="lg" />
            <span className="text-[13px] text-fg-subtle"><span className="tabular-nums">{fmtCount(c.registered + (going ? 1 : 0))}</span> registered</span>
          </div>
        </section>

        <PlanSummary c={c} href={`/compete/contests/${c.id}/plan${q}`} />

        <section aria-label="Problems" className="rounded-2xl border border-line bg-panel p-5">
          <div className="flex items-baseline justify-between">
            <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Problems</h2>
            <span className="text-[12.5px] text-fg-subtle">Revealed when the round starts</span>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {c.problems.map((p) => (
              <li key={p.label} className="flex items-center gap-3 rounded-xl bg-subtle px-3.5 py-2.5">
                <span className="grid size-7 place-items-center rounded-lg bg-panel text-[12.5px] font-semibold text-fg-muted">{p.label}</span>
                <span className="flex flex-1 items-center gap-2 text-[13.5px] text-fg-subtle"><Icon icon={LockIcon} size={13} /> Hidden</span>
                <span className="text-[12.5px] tabular-nums text-fg-muted">{p.points} pts</span>
                <span className="hidden w-16 sm:block"><span className="block h-1 overflow-hidden rounded-full bg-accent/15"><span className="block h-full rounded-full bg-accent" style={{ width: `${p.solvedPct}%` }} /></span></span>
              </li>
            ))}
          </ul>
        </section>

        <section aria-label="Rules" className="rounded-2xl border border-line bg-panel p-5">
          <h2 className="text-[15px] font-semibold tracking-[-0.015em] text-fg">Rules and scoring</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {c.rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-[13.5px] leading-relaxed text-fg-muted"><span aria-hidden="true" className="mt-2 size-1 shrink-0 rounded-full bg-fg-subtle" />{r}</li>
            ))}
          </ul>
        </section>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-6 lg:self-start" aria-label="Before you start">
        <section className="rounded-2xl border border-line bg-panel p-4">
          <h2 className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">The round</h2>
          <dl className="mt-3 grid grid-cols-2 gap-2">
            {[
              ["Starts", times(c, today).start.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })],
              ["Length", fmtDuration(c.durationMin)],
              ["Problems", String(c.problems.length)],
              ["Points", String(c.problems.reduce((a, p) => a + p.points, 0))],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-subtle px-3 py-2">
                <dd className="text-[15px] font-semibold tabular-nums tracking-[-0.01em] text-fg">{v}</dd>
                <dt className="text-[11.5px] text-fg-subtle">{k}</dt>
              </div>
            ))}
          </dl>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {c.topics.map((t) => (
              <li key={t} className="rounded-md bg-subtle px-2 py-0.5 text-[11.5px] font-medium text-fg-muted">{t}</li>
            ))}
          </ul>
        </section>
      </aside>
    </div>
  );
}

