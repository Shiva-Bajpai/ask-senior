"use client";

import { ArrowDown01Icon, ArrowRight01Icon, Calendar03Icon, Copy01Icon, Notebook01Icon, RefreshIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { fmt, heardTerms, type Config, type Graded, type Report as ReportT } from "@/lib/interview/data";
import { SenOrb } from "../learn2/sen-orb";
import { Icon } from "../ui";
import { SenTick } from "./sen-tick";
import { DevMark } from "./dev-mark";

const JUDGING = ["Listening back to every answer", "Scoring against the job description", "Spotting patterns in how you answer", "Writing your scorecard", "Building your practice plan"];

/** Sen reviews the round. Short, and shows the work. */
export function Judging({ onDone }: { onDone: () => void }) {
  const [i, setI] = useState(0);
  useEffect(() => {
    if (i >= JUDGING.length) {
      const t = setTimeout(onDone, 500);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => setI(i + 1), 900);
    return () => clearTimeout(t);
  }, [i, onDone]);
  return (
    <div className="mx-auto w-full max-w-[560px] px-4 py-10 sm:py-16">
      <section className="iv-rise rounded-3xl border border-line bg-panel p-7 text-center sm:p-10">
        <div className="iv-stage mx-auto size-[140px]" data-mode="thinking">
          <span className="iv-ring" /> <span className="iv-ring" /> <span className="iv-ring" />
          <SenOrb size={84} state="thinking" />
        </div>
        <h1 className="mt-5 text-[24px] font-semibold tracking-[-0.03em] text-fg">Sen is reviewing your round</h1>
        <p className="mt-1 text-[14px] text-fg-muted">This takes a few seconds.</p>
        <ol className="mx-auto mt-6 max-w-[340px] space-y-2.5 text-left" aria-live="polite">
          {JUDGING.map((s, n) => (
            <li key={s} className={cn("flex items-center gap-3 text-[14px] transition-opacity", n > i ? "opacity-30" : "opacity-100")}>
              {n < i ? (
                <SenTick size={20} />
              ) : (
                <span className={cn("grid size-5 shrink-0 place-items-center rounded-[32%]", n === i ? "border-2 border-accent" : "border border-line")}>
                  {n === i && <span className="size-1.5 animate-ping rounded-full bg-accent motion-reduce:animate-none" />}
                </span>
              )}
              <span className={n === i ? "font-medium text-fg" : "text-fg-muted"}>{s}</span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}

function ScoreRing({ value, size = 148 }: { value: number; size?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setV(value), 120);
    return () => clearTimeout(t);
  }, [value]);
  const r = (size - 14) / 2;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`Overall score ${value} out of 100`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={10} className="stroke-accent/15" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={10} strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - v / 100)} className="iv-ring-fill stroke-accent" />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <span className="block text-[40px] font-semibold leading-none tabular-nums tracking-[-0.04em] text-fg">{value}</span>
          <span className="mt-1 block text-[12px] text-fg-subtle">out of 100</span>
        </div>
      </div>
    </div>
  );
}

function Radar({ skills }: { skills: ReportT["skills"] }) {
  const n = skills.length;
  const S = 260;
  const cx = S / 2;
  const R = 92;
  const pt = (i: number, v: number) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    return [cx + Math.cos(a) * R * (v / 100), cx + Math.sin(a) * R * (v / 100)] as const;
  };
  const poly = (f: (i: number) => number) => skills.map((_, i) => pt(i, f(i)).join(",")).join(" ");
  return (
    <svg viewBox={`0 0 ${S} ${S}`} className="mx-auto w-full max-w-[300px] text-fg-subtle" role="img" aria-label="Skill radar">
      {[25, 50, 75, 100].map((g) => (
        <polygon key={g} points={poly(() => g)} fill="none" stroke="currentColor" strokeOpacity={0.25} strokeWidth={1} />
      ))}
      {skills.map((_, i) => {
        const [x, y] = pt(i, 100);
        return <line key={i} x1={cx} y1={cx} x2={x} y2={y} stroke="currentColor" strokeOpacity={0.2} />;
      })}
      <polygon points={poly((i) => skills[i].target)} fill="none" stroke="currentColor" strokeDasharray="3 3" strokeOpacity={0.7} />
      <polygon points={poly((i) => skills[i].score)} className="fill-accent/20 stroke-accent iv-pop" strokeWidth={2} strokeLinejoin="round" style={{ transformOrigin: "50% 50%" }} />
      {skills.map((s, i) => {
        const [x, y] = pt(i, s.score);
        return <circle key={s.skill} cx={x} cy={y} r={3.5} className="fill-accent" />;
      })}
      {skills.map((s, i) => {
        const [x, y] = pt(i, 122);
        return (
          <text key={s.skill} x={x} y={y} textAnchor={x < cx - 6 ? "end" : x > cx + 6 ? "start" : "middle"} dominantBaseline="middle" fontSize={10.5} className="fill-current">
            {s.skill}
          </text>
        );
      })}
    </svg>
  );
}

const tone = (n: number, t: number) => (n >= t ? "text-success" : n >= t - 15 ? "text-accent-fg" : "text-danger");

function QCard({ g, i, onRetry }: { g: Graded; i: number; onRetry: () => void }) {
  const [open, setOpen] = useState(i === 0);
  return (
    <li className="rounded-2xl border border-line bg-panel">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 p-4 text-left">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-subtle text-[12px] font-semibold tabular-nums text-fg-muted">{i + 1}</span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-medium text-fg">{g.q.text}</span>
          <span className="block text-[12px] text-fg-subtle">{g.q.skill} · {fmt(g.answer.seconds)}</span>
        </span>
        <span className={cn("text-[20px] font-semibold tabular-nums tracking-[-0.03em]", tone(g.score, 70))}>{g.score}</span>
        <Icon icon={ArrowDown01Icon} size={16} className={cn("text-fg-subtle transition-transform", open && "rotate-180")} />
      </button>
      {open && (
        <div className="iv-rise space-y-4 px-4 pb-4">
          <div className="flex flex-wrap gap-1.5">
            {g.signals.map((s) => (
              <span key={s.label} className={cn("rounded-lg px-2.5 py-1 text-[12px] font-medium", s.tone === "good" ? "bg-success/10 text-success" : "bg-streak/15 text-streak")}>
                {s.label}
              </span>
            ))}
          </div>
          <div className="rounded-xl bg-subtle p-3.5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">You said</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-fg-muted">{g.answer.text}{g.answer.followUpText ? ` … ${g.answer.followUpText}` : ""}</p>
          </div>
          {heardTerms(g.q, `${g.answer.text} ${g.answer.followUpText ?? ""}`).length > 0 && (
            <div>
              <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Key terms Sen heard</p>
              <div className="flex flex-wrap gap-1.5">
                {heardTerms(g.q, `${g.answer.text} ${g.answer.followUpText ?? ""}`).map((t) => (
                  <span key={t} className="rounded-lg bg-accent-soft px-2 py-1 text-[12.5px] font-medium text-accent-fg">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.07em] text-success">You covered</p>
              <ul className="space-y-1.5">
                {g.hit.length ? g.hit.map((h) => <li key={h} className="flex gap-2 text-[13px] text-fg-muted"><Icon icon={Tick02Icon} size={13} strokeWidth={3} className="mt-0.5 text-success" />{h}</li>) : <li className="text-[13px] text-fg-subtle">None of the key ideas yet.</li>}
              </ul>
            </div>
            <div>
              <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.07em] text-streak">You missed</p>
              <ul className="space-y-1.5">
                {g.missed.length ? g.missed.map((h) => <li key={h} className="flex gap-2 text-[13px] text-fg-muted"><span className="mt-[7px] size-1.5 shrink-0 rounded-full bg-streak" />{h}</li>) : <li className="text-[13px] text-fg-subtle">Nothing. Nicely done.</li>}
              </ul>
            </div>
          </div>
          <div className="rounded-xl border border-accent/30 bg-accent-soft p-3.5">
            <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg"><SenOrb size={16} /> A stronger answer</p>
            <p className="mt-1.5 text-[13.5px] leading-relaxed text-fg">{g.q.better}</p>
          </div>
          <button type="button" onClick={onRetry} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line px-3 text-[13px] font-medium text-fg-muted hover:bg-hover hover:text-fg">
            <Icon icon={RefreshIcon} size={13} /> Try this question again
          </button>
        </div>
      )}
    </li>
  );
}

export function ReportView({ cfg, report, prev, onAgain, onRetry }: { cfg: Config; report: ReportT; prev: number | null; onAgain: () => void; onRetry: (qid: string) => void }) {
  const [noted, setNoted] = useState(false);
  const [booked, setBooked] = useState(false);
  const [copied, setCopied] = useState(false);
  const v = report.verdict;
  const delta = prev === null ? null : report.overall - prev;

  const copy = async () => {
    const text = `Ask Senior mock interview: ${cfg.role}${cfg.company ? ` at ${cfg.company}` : ""}\nScore ${report.overall}/100 (${v.label})\n${report.skills.map((s) => `${s.skill}: ${s.score}`).join("\n")}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {}
  };

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      {/* hero */}
      <section className="iv-rise overflow-hidden rounded-3xl border border-line bg-panel p-5 shadow-none sm:p-8">
        <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
          <ScoreRing value={report.overall} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">Your scorecard · {cfg.role}{cfg.company ? ` · ${cfg.company}` : ""}</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-center gap-2.5 sm:justify-start">
              <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg sm:text-[32px]">{v.label}</h1>
              <span className={cn("rounded-lg px-2.5 py-1 text-[12px] font-medium", v.tone === "success" ? "bg-success/10 text-success" : v.tone === "accent" ? "bg-accent-soft text-accent-fg" : "bg-streak/15 text-streak")}>
                Bar for your level: {report.skills[0]?.target}
              </span>
              {delta !== null && delta > 0 && (
                <span className={cn("rounded-lg px-2.5 py-1 text-[12px] font-medium tabular-nums", delta >= 0 ? "bg-success/10 text-success" : "bg-subtle text-fg-muted")}>
                  {delta >= 0 ? "+" : ""}{delta} since last time
                </span>
              )}
            </div>
            <p className="mx-auto mt-2 max-w-[58ch] text-[14.5px] leading-relaxed text-fg-muted sm:mx-0">{v.line}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
              <button type="button" onClick={onAgain} className="btn-primary inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-semibold">
                <Icon icon={RefreshIcon} size={15} /> Interview again
              </button>
              <button type="button" onClick={copy} className="inline-flex h-10 items-center gap-2 rounded-xl border border-line px-3.5 text-[13.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg">
                <Icon icon={copied ? Tick02Icon : Copy01Icon} size={15} /> {copied ? "Copied" : "Copy scorecard"}
              </button>
            </div>
          </div>
        </div>
        <div className="mt-6 flex gap-3 rounded-2xl bg-subtle p-4">
          <DevMark size={40} />
          <div>
            <p className="text-[13px] font-semibold text-fg">Dev&apos;s take, as your interviewer</p>
            <p className="mt-0.5 text-[14px] leading-relaxed text-fg-muted">{report.overall >= 75 ? `I would move you forward, ${cfg.role.toLowerCase()} round cleared.` : report.overall >= 55 ? "I would keep you in the conversation, but I'd want to see the gaps closed first." : "I would not move you forward yet. The fundamentals need another pass."}</p>
          </div>
        </div>
        <div className="mt-3 flex gap-3 rounded-2xl bg-subtle p-4">
          <SenOrb size={34} state="speaking" />
          <div>
            <p className="text-[13px] font-semibold text-fg">Sen&apos;s note</p>
            <p className="mt-0.5 text-[14px] leading-relaxed text-fg-muted">{report.summary}</p>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {/* skills */}
          <section className="iv-rise rounded-2xl border border-line bg-panel p-5 sm:p-6" style={{ ["--i" as string]: 1 }}>
            <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Skill by skill</h2>
            <p className="mt-1 text-[13.5px] text-fg-muted">Your score against the bar the role sets for your level.</p>
            <div className="mt-4 grid items-center gap-6 sm:grid-cols-2">
              {report.skills.length >= 3 ? <Radar skills={report.skills} /> : null}
              <ul className={cn("space-y-4", report.skills.length < 3 && "sm:col-span-2")}>
                {report.skills.map((s, i) => (
                  <li key={s.skill}>
                    <div className="flex items-baseline justify-between text-[13.5px]">
                      <span className="font-medium text-fg">{s.skill}</span>
                      <span className={cn("font-semibold tabular-nums", tone(s.score, s.target))}>{s.score}</span>
                    </div>
                    <div className="relative mt-1.5 h-1.5 rounded-full bg-accent/15">
                      <span className="iv-grow absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${s.score}%`, ["--i" as string]: i }} />
                      <span className="absolute -top-1 h-3.5 w-0.5 rounded-full bg-fg-subtle" style={{ left: `${s.target}%` }} aria-hidden="true" />
                    </div>
                  </li>
                ))}
                <li className="flex items-center gap-2 text-[12px] text-fg-subtle"><span className="h-3 w-0.5 rounded-full bg-fg-subtle" /> The bar for your level</li>
              </ul>
            </div>
          </section>

          {/* strengths and gaps */}
          <section className="iv-rise grid gap-4 sm:grid-cols-2" style={{ ["--i" as string]: 2 }}>
            <div className="rounded-2xl border border-line bg-panel p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-success">Strengths</p>
              <ul className="mt-3 space-y-2">
                {report.strengths.length ? report.strengths.map((s) => <li key={s} className="flex items-center gap-2 text-[14px] text-fg"><Icon icon={Tick02Icon} size={14} strokeWidth={3} className="text-success" />{s}</li>) : <li className="text-[13.5px] text-fg-muted">Nothing above the bar yet. That is where we start.</li>}
              </ul>
            </div>
            <div className="rounded-2xl border border-line bg-panel p-5">
              <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-streak">Work on next</p>
              <ul className="mt-3 space-y-2">
                {report.gaps.length ? report.gaps.map((s) => <li key={s} className="flex items-center gap-2 text-[14px] text-fg"><span className="size-1.5 rounded-full bg-streak" />{s}</li>) : <li className="text-[13.5px] text-fg-muted">Everything is at the bar. Try the tough setting.</li>}
              </ul>
            </div>
          </section>

          {/* patterns */}
          <section className="iv-rise rounded-2xl border border-line bg-panel p-5 sm:p-6" style={{ ["--i" as string]: 3 }}>
            <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">How you answer</h2>
            <p className="mt-1 text-[13.5px] text-fg-muted">Patterns Sen noticed across the round. Average {fmt(report.avgSeconds)} per answer.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {report.patterns.map((p) => (
                <div key={p.label} className="rounded-2xl bg-subtle p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-fg-muted">{p.label}</span>
                    <span className={cn("text-[14px] font-semibold tabular-nums", p.tone === "good" ? "text-success" : "text-streak")}>{p.value}</span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] leading-snug text-fg-muted">{p.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* questions */}
          <section>
            <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Every question, reviewed</h2>
            <ul className="mt-3 space-y-3">
              {report.graded.map((g, i) => (
                <QCard key={g.q.id} g={g} i={i} onRetry={() => onRetry(g.q.id)} />
              ))}
            </ul>
          </section>
        </div>

        {/* what Sen made for you */}
        <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
          <section className="iv-rise rounded-2xl border border-line bg-panel p-5" style={{ ["--i" as string]: 2 }}>
            <div className="flex items-center gap-2.5">
              <SenOrb size={28} state="cheer" />
              <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">What Sen made for you</h2>
            </div>
            <p className="mt-2 text-[12.5px] text-fg-subtle">A 6 day plan aimed at your gaps.</p>
            <ol className="mt-4 space-y-3">
              {report.plan.map((p, i) => (
                <li key={p.day} className="iv-rise flex gap-3" style={{ ["--i" as string]: i + 3 }}>
                  <span className="mt-0.5 w-11 shrink-0 text-[12px] font-semibold tabular-nums text-accent-fg">{p.day}</span>
                  <span className="min-w-0">
                    <span className="block text-[13.5px] font-medium text-fg">{p.title}</span>
                    <span className="block text-[12.5px] leading-snug text-fg-muted">{p.text}</span>
                    <Link href={p.href} className="mt-1 inline-flex items-center gap-1 text-[12.5px] font-medium text-accent-fg hover:underline">
                      {p.cta} <Icon icon={ArrowRight01Icon} size={12} />
                    </Link>
                  </span>
                </li>
              ))}
            </ol>
          </section>

          <section className="iv-rise rounded-2xl border border-line bg-panel p-5" style={{ ["--i" as string]: 4 }}>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Notes for your notebook</h2>
            {report.notes.length ? (
              <ul className="mt-3 space-y-2">
                {report.notes.map((n) => (
                  <li key={n.title + n.text} className="rounded-xl bg-subtle px-3 py-2.5">
                    <span className="block text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">{n.title}</span>
                    <span className="block text-[13px] leading-snug text-fg-muted">{n.text}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-[13px] text-fg-muted">No gaps to note. Nicely done.</p>
            )}
            <button type="button" disabled={!report.notes.length || noted} onClick={() => setNoted(true)} className={cn("mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl text-[13.5px] font-medium transition-colors", noted ? "bg-success text-white" : "border border-line text-fg-muted hover:bg-hover hover:text-fg")}>
              <Icon icon={noted ? Tick02Icon : Notebook01Icon} size={15} strokeWidth={noted ? 3 : 1.6} /> {noted ? "Added to notebook" : "Add to notebook"}
            </button>
          </section>

          <section className="iv-rise rounded-2xl border border-line bg-panel p-5" style={{ ["--i" as string]: 5 }}>
            <h2 className="text-[15px] font-semibold tracking-[-0.01em] text-fg">Interview again in 3 days</h2>
            <p className="mt-1 text-[13px] leading-snug text-fg-muted">Same role, fresh questions. Sen compares it with today.</p>
            <button type="button" onClick={() => setBooked(true)} disabled={booked} className={cn("mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl text-[13.5px] font-semibold", booked ? "bg-success text-white" : "btn-primary")}>
              <Icon icon={booked ? Tick02Icon : Calendar03Icon} size={15} strokeWidth={booked ? 3 : 1.6} /> {booked ? "Reminder set" : "Remind me"}
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}
