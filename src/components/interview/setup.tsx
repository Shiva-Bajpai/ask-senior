"use client";

import { Add01Icon, ArrowLeft01Icon, Delete02Icon, MoreHorizontalIcon, RefreshIcon, ViewIcon, Search01Icon, ArrowRight01Icon, Briefcase01Icon, ChartRadarIcon, Cancel01Icon, File02Icon, Idea01Icon, Mic01Icon, Target01Icon, Tick02Icon } from "@hugeicons/core-free-icons";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { LENGTHS, LEVELS, ROLES, ROLE_DEFAULTS, SAMPLE_JD, SKILLS, STYLES, extractSkills, familyFor, verdictFor, type Config, type Family, type Focus, type Level, type Skill, type Style } from "@/lib/interview/data";
import { interviewHistory, usePastInterviews, type PastInterview } from "@/lib/interview/history";
import { usePopover } from "@/lib/use-popover";
import { EmptyState } from "../empty-art";
import { SenOrb } from "../learn2/sen-orb";
import { DEV_COLOR, DevMark } from "./dev-mark";
import { Icon, menuItem, popoverPanel } from "../ui";

export type Draft = { role: string; company: string; level: Level; jd: string; picked: Skill[] | null; focus: Focus; count: number; style: Style };
export const DEFAULT_DRAFT: Draft = { role: "", company: "", level: "newgrad", jd: "", picked: null, focus: "mixed", count: 5, style: "standard" };

export function toConfig(d: Draft): Config {
  const family = familyFor(d.role, d.jd);
  const skills = d.picked ?? extractSkills(d.jd, family);
  return { family, role: d.role.trim() || "Software engineer", company: d.company.trim(), level: d.level, jd: d.jd, skills, focus: d.focus, count: d.count, style: d.style };
}

const HOW = [
  { icon: File02Icon, title: "Tell Sen about the role", text: "A few quick questions, one at a time." },
  { icon: Mic01Icon, title: "Sit the interview", text: "Sen asks, listens and follows up." },
  { icon: ChartRadarIcon, title: "Get your scorecard", text: "Where you stand, and a plan to improve." },
];

/** A small, honest sketch of a round and its scorecard. Static, not a recording. */
function Preview() {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative mx-auto w-full max-w-[430px] pb-2" aria-hidden="true">
      {/* the room */}
      <div className="rounded-2xl border border-line bg-subtle p-3.5 pb-4 sm:p-4">
        <div className="flex items-center gap-2.5">
          <div className="iv-stage size-[48px] shrink-0" data-mode="speaking" style={{ ["--iv-c" as string]: DEV_COLOR }}>
            <span className="iv-ring" /> <span className="iv-ring" /> <span className="iv-ring" />
            <DevMark size={34} state="speaking" />
          </div>
          <div className="min-w-0">
            <p className="text-[13.5px] font-semibold leading-tight text-fg">Dev</p>
            <p className="flex items-center gap-2 text-[12px] text-fg-muted">
              <span className="iv-bars" style={{ color: DEV_COLOR }} data-on="true">
                {Array.from({ length: 7 }).map((_, i) => (
                  <i key={i} />
                ))}
              </span>
              Asking
            </p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-panel px-2 py-1 text-[11.5px] font-medium tabular-nums text-fg-muted">
            <span className="size-1.5 rounded-full bg-danger" /> Live · 4:12
          </span>
        </div>
        <p className="mt-3 max-w-[92%] rounded-2xl rounded-tl-md bg-panel px-3.5 py-2.5 text-[13px] leading-relaxed text-fg">Explain how a hash map works, and what happens when two keys land in the same bucket.</p>
        <p className="ml-auto mt-2 w-fit max-w-[86%] rounded-2xl rounded-tr-md bg-accent-solid px-3.5 py-2.5 text-[13px] leading-relaxed text-on-accent">A hash function turns the key into an index. Collisions use chaining…</p>
        <div className="mt-3 flex flex-col items-start gap-1.5">
          {["Hash function", "Collisions"].map((t) => (
            <span key={t} className="inline-flex items-center gap-1 rounded-lg bg-success/10 px-2 py-1 text-[11.5px] font-medium text-success">
              <Icon icon={Tick02Icon} size={10} strokeWidth={3} /> {t}
            </span>
          ))}
        </div>
      </div>

      {/* the scorecard, small, floating over the corner */}
      <div className="iv-pop absolute bottom-0 right-0 flex w-[188px] items-center gap-3 rounded-2xl border border-line bg-elevated p-3 shadow-pop sm:-right-3" style={{ ["--d" as string]: "450ms" }}>
        <div className="relative size-[46px] shrink-0">
          <svg width="46" height="46" viewBox="0 0 56 56" className="-rotate-90">
            <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" style={{ stroke: DEV_COLOR, strokeOpacity: 0.16 }} />
            <circle cx="28" cy="28" r={r} fill="none" strokeWidth="6" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * 0.22} style={{ stroke: DEV_COLOR }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center text-[16px] font-semibold tabular-nums tracking-[-0.04em] text-fg">78</span>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Scorecard</p>
          <p className="mt-0.5 text-[13px] font-medium leading-tight" style={{ color: `color-mix(in srgb, ${DEV_COLOR} 72%, #000)` }}>Interview ready</p>
        </div>
      </div>
    </div>
  );
}

/** The three dots on a past interview: reopen the scorecard, take it again, or delete it (with a centered confirmation). */
function CardMenu({ p, onOpen, onRetake }: { p: PastInterview; onOpen: (p: PastInterview) => void; onRetake: (p: PastInterview) => void }) {
  const pop = usePopover();
  const [asking, setAsking] = useState(false);
  const canOpen = !!p.cfg && !!p.answers?.length;

  useEffect(() => {
    if (!asking) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setAsking(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [asking]);

  return (
    <div className="relative self-start" {...pop.rootProps}>
      <button type="button" {...pop.triggerProps} aria-haspopup="menu" aria-label={`Options for ${p.role} interview`} className="inline-flex size-8 items-center justify-center rounded-lg text-fg-muted transition-colors hover:bg-hover hover:text-fg aria-expanded:bg-hover aria-expanded:text-fg">
        <Icon icon={MoreHorizontalIcon} size={18} />
      </button>
      {pop.open && (
        <div role="menu" {...pop.panelProps} className={cn(popoverPanel, "right-0 top-full mt-1 w-[200px]")}>
          <button type="button" role="menuitem" disabled={!canOpen} onClick={() => { pop.close(false); onOpen(p); }} className={cn(menuItem, "disabled:opacity-40")}>
            <Icon icon={ViewIcon} size={15} /> View scorecard
          </button>
          <button type="button" role="menuitem" onClick={() => { pop.close(false); onRetake(p); }} className={menuItem}>
            <Icon icon={RefreshIcon} size={15} /> Interview again
          </button>
          <button type="button" role="menuitem" onClick={() => { pop.close(false); setAsking(true); }} className={cn(menuItem, "text-danger hover:text-danger")}>
            <Icon icon={Delete02Icon} size={15} /> Delete
          </button>
        </div>
      )}
      {asking &&
        createPortal(
          <div className="fixed inset-0 z-[55] grid place-items-center bg-scrim px-4" onClick={() => setAsking(false)}>
            <div role="dialog" aria-modal="true" aria-labelledby={`del-${p.id}`} onClick={(e) => e.stopPropagation()} className="w-full max-w-[400px] rounded-3xl border border-line bg-elevated p-6 text-center animate-pop">
              <span className="mx-auto grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
                <Icon icon={Delete02Icon} size={22} />
              </span>
              <h2 id={`del-${p.id}`} className="mt-3 text-[20px] font-semibold tracking-[-0.025em] text-fg">
                Delete this interview?
              </h2>
              <p className="mx-auto mt-1.5 max-w-[34ch] text-[14px] leading-relaxed text-fg-muted">
                Your {p.role.toLowerCase()} interview from {new Date(p.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })} and its score will be removed. This can&apos;t be undone.
              </p>
              <div className="mt-6 flex gap-3">
                <button type="button" autoFocus onClick={() => setAsking(false)} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl border border-line text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                  Cancel
                </button>
                <button type="button" onClick={() => { setAsking(false); interviewHistory.remove(p.id); }} className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-danger text-[14px] font-semibold text-white">
                  Delete
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

/** The landing page: calm, one action. Everything else happens in the create flow. */
export function Landing({ onCreate, onOpen, onRetake }: { onCreate: () => void; onOpen: (p: PastInterview) => void; onRetake: (p: PastInterview) => void }) {
  const past = usePastInterviews();
  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <section className="iv-rise grid items-center gap-10 rounded-3xl border border-line bg-panel px-6 py-4 sm:px-9 sm:py-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)] lg:gap-12">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg">Mock interview</p>
          <h1 className="mt-2 max-w-[16ch] text-[32px] font-semibold leading-[1.08] tracking-[-0.04em] text-fg sm:text-[40px]">Practice the interview before the real one</h1>
          <p className="mt-3 max-w-[48ch] text-[14.5px] leading-relaxed text-fg-muted">Sen plays your interviewer for the role you want. It asks, listens, follows up, then shows you exactly where to improve.</p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button type="button" onClick={onCreate} className="btn-primary inline-flex h-12 items-center gap-2 rounded-xl px-6 text-[15px] font-semibold">
              <Icon icon={Add01Icon} size={17} strokeWidth={2} /> Create interview
            </button>
            <span className="text-[13px] text-fg-subtle">Takes about a minute to set up</span>
          </div>
        </div>
        <div className="lg:pb-0">
          <Preview />
        </div>
      </section>

      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {HOW.map((s, i) => (
          <li key={s.title} className="iv-rise flex items-start gap-3 rounded-2xl bg-subtle p-4" style={{ ["--i" as string]: i + 1 }}>
            <span className="grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-panel text-fg-muted">
              <Icon icon={s.icon} size={17} />
            </span>
            <span>
              <span className="block text-[14px] font-medium text-fg">
                <span className="mr-1 tabular-nums text-fg-subtle">{i + 1}.</span>
                {s.title}
              </span>
              <span className="block text-[13px] leading-snug text-fg-muted">{s.text}</span>
            </span>
          </li>
        ))}
      </ol>

      <section className="mt-9">
        <h2 className="text-[19px] font-semibold tracking-[-0.025em] text-fg">Your interviews</h2>
        {past.length === 0 ? (
          <div className="mt-3 rounded-2xl border border-line bg-panel">
            <EmptyState art="chart" size={112} title="No interviews yet" message="Create your first one. Its scorecard shows up here, and Sen compares every next round with it." />
          </div>
        ) : (
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {past.slice(0, 6).map((p) => {
              const v = verdictFor(p.score);
              const R = 24;
              const C = 2 * Math.PI * R;
              const tone = v.tone === "success" ? "text-success" : v.tone === "accent" ? "text-accent" : "text-fg-muted";
              return (
                <li key={p.id} className="flex items-center gap-4 rounded-2xl border border-line bg-panel p-4 shadow-none sm:p-5">
                  <span className="relative grid size-[60px] shrink-0 place-items-center" role="img" aria-label={`Score ${p.score} out of 100`}>
                    <svg viewBox="0 0 60 60" className="absolute inset-0 -rotate-90">
                      <circle cx="30" cy="30" r={R} fill="none" strokeWidth="5" className="stroke-subtle" />
                      <circle cx="30" cy="30" r={R} fill="none" strokeWidth="5" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - Math.min(100, p.score) / 100)} className={cn("stroke-current", tone)} />
                    </svg>
                    <span className="text-[18px] font-semibold leading-none tabular-nums tracking-[-0.03em] text-fg">{p.score}</span>
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14.5px] font-semibold tracking-[-0.01em] text-fg">{p.role}</span>
                      {p.company ? <span className="shrink-0 rounded-lg bg-subtle px-2 py-0.5 text-[12px] font-medium text-fg-muted">{p.company}</span> : null}
                    </span>
                    <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[12.5px] text-fg-subtle">
                      <span className={cn("font-medium", v.tone === "success" ? "text-success" : v.tone === "accent" ? "text-accent-fg" : "text-fg-muted")}>{v.label}</span>
                      <span aria-hidden>·</span>
                      <span className="tabular-nums">{new Date(p.at).toLocaleDateString(undefined, { day: "numeric", month: "short" })}</span>
                      <span aria-hidden>·</span>
                      <span className="tabular-nums">{p.questions} questions</span>
                    </span>
                    {p.gaps[0] ? (
                      <span className="mt-2 inline-flex max-w-full items-center gap-1.5 rounded-lg bg-subtle px-2.5 py-1 text-[12px] text-fg-muted">
                        <Icon icon={Target01Icon} size={12} />
                        <span className="truncate">Work on {p.gaps[0].toLowerCase()}</span>
                      </span>
                    ) : null}
                  </span>
                  <CardMenu p={p} onOpen={onOpen} onRetake={onRetake} />
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

type StepId = "role" | "level" | "jd" | "skills" | "style" | "review";
const ORDER: StepId[] = ["role", "level", "jd", "skills", "style", "review"];
const TITLE: Record<StepId, { q: string; hint: string }> = {
  role: { q: "Which role are you preparing for?", hint: "Type any role. Sen builds questions to fit it." },
  level: { q: "Where are you in your career?", hint: "This sets the bar Sen scores you against." },
  jd: { q: "Paste the job description", hint: "Sen reads it to find what the role really tests. You can skip this." },
  skills: { q: "These are the skills Sen will judge", hint: "Tap to add or remove." },
  style: { q: "How should Sen run it?", hint: "You can keep the defaults." },
  review: { q: "Ready to create your interview?", hint: "Sen will read the brief and plan your round." },
};

function Option({ on, onClick, title, hint, icon }: { on: boolean; onClick: () => void; title: string; hint?: string; icon?: typeof Briefcase01Icon }) {
  return (
    <button type="button" role="radio" aria-checked={on} onClick={onClick} className={cn("flex w-full items-center gap-3 rounded-xl border p-3.5 text-left transition-colors active:scale-[0.99]", on ? "border-accent bg-accent-soft" : "border-line bg-panel hover:bg-hover")}>
      {icon && (
        <span className={cn("grid size-9 shrink-0 place-items-center rounded-xl border border-line bg-subtle", on ? "text-accent-fg" : "text-fg-muted")}>
          <Icon icon={icon} size={17} />
        </span>
      )}
      <span className="min-w-0 flex-1">
        <span className={cn("block text-[14.5px] font-medium", on ? "text-accent-fg" : "text-fg")}>{title}</span>
        {hint && <span className="block text-[12.5px] text-fg-subtle">{hint}</span>}
      </span>
      <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border", on ? "border-accent bg-accent text-on-accent" : "border-line-strong")}>{on && <Icon icon={Tick02Icon} size={11} strokeWidth={3} />}</span>
    </button>
  );
}

const Label = ({ children }: { children: React.ReactNode }) => <span className="mb-2 block text-[13px] font-medium text-fg-muted">{children}</span>;

const POPULAR = ["Software engineer", "Frontend developer", "Backend developer", "Full stack developer", "Data analyst", "Machine learning engineer"];

/** Type any role and see matches as you go. Only a few popular roles are shown up front; anything typed is accepted. */
function RolePicker({ value, q, setQ, onPick }: { value: string; q: string; setQ: (v: string) => void; onPick: (label: string) => void }) {
  const query = q.trim().toLowerCase();
  const matches = query ? ROLES.filter((r) => r.label.toLowerCase().includes(query) || r.group.toLowerCase().includes(query)).slice(0, 6) : [];
  const exact = ROLES.some((r) => r.label.toLowerCase() === query);
  const pick = (label: string) => {
    onPick(label);
    setQ("");
  };

  if (value && !query) {
    return (
      <div className="iv-rise flex items-center gap-3 rounded-xl border border-accent bg-accent-soft p-3.5">
        <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-panel text-accent-fg">
          <Icon icon={Briefcase01Icon} size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] font-semibold tracking-[-0.01em] text-fg">{value}</span>
          <span className="block text-[12.5px] text-fg-subtle">Selected role</span>
        </span>
        <button type="button" onClick={() => onPick("")} className="inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] font-medium text-fg-muted hover:bg-panel hover:text-fg">
          Change
        </button>
      </div>
    );
  }

  return (
    <div>
      <label className="block">
        <span className="sr-only">Search or type a role</span>
        <span className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 transition-colors focus-within:border-accent">
          <Icon icon={Search01Icon} size={16} className="text-fg-subtle" />
          <input
            autoFocus
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim()) {
                e.preventDefault();
                pick(matches[0] && (exact || matches.length === 1) ? matches[0].label : q.trim());
              }
            }}
            placeholder="Type a role, e.g. Data analyst"
            className="h-12 w-full bg-transparent text-[14.5px] text-fg outline-none placeholder:text-fg-subtle"
          />
        </span>
      </label>

      {query ? (
        <ul role="listbox" aria-label="Matching roles" className="iv-rise mt-2 overflow-hidden rounded-xl border border-line bg-panel">
          {matches.map((r) => (
            <li key={r.label}>
              <button type="button" role="option" aria-selected={false} onClick={() => pick(r.label)} className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-hover">
                <span className="text-[14px] font-medium text-fg">{r.label}</span>
                <span className="text-[12px] text-fg-subtle">{r.group}</span>
              </button>
            </li>
          ))}
          {!exact && (
            <li>
              <button type="button" role="option" aria-selected={false} onClick={() => pick(q.trim())} className={cn("flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-hover", matches.length > 0 && "border-t border-line")}>
                <span className="grid size-6 place-items-center rounded-md bg-accent-soft text-accent-fg">
                  <Icon icon={Add01Icon} size={13} />
                </span>
                <span className="min-w-0 truncate text-[14px] font-medium text-fg">Use &ldquo;{q.trim()}&rdquo;</span>
                <span className="ml-auto shrink-0 text-[12px] text-fg-subtle">Custom role</span>
              </button>
            </li>
          )}
        </ul>
      ) : (
        <div className="mt-4">
          <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Popular</p>
          <div className="flex flex-wrap gap-2">
            {POPULAR.map((r) => (
              <button key={r} type="button" onClick={() => pick(r)} className="inline-flex h-9 items-center rounded-lg border border-line px-3 text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                {r}
              </button>
            ))}
          </div>
          <p className="mt-3 text-[12.5px] text-fg-subtle">Not listed? Just type your role. Sen can interview for any of them.</p>
        </div>
      )}
    </div>
  );
}

/** Chosen skills as removable chips, a search box that accepts any skill, and a few suggestions. */
function SkillPicker({ skills, family, fromJd, roleName, onChange }: { skills: Skill[]; family: Family; fromJd: boolean; roleName: string; onChange: (v: Skill[]) => void }) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const has = (n: string) => skills.some((x) => x.toLowerCase() === n.toLowerCase());
  const add = (n: string) => {
    const name = n.trim();
    if (name && !has(name)) onChange([...skills, name]);
    setQ("");
  };
  const matches = query ? SKILLS.filter((x) => x.toLowerCase().includes(query) && !has(x)).slice(0, 5) : [];
  const exactAny = SKILLS.some((x) => x.toLowerCase() === query) || has(q.trim());
  const suggested = [...ROLE_DEFAULTS[family], ...SKILLS].filter((x, i, a) => a.indexOf(x) === i && !has(x)).slice(0, 6);

  return (
    <div>
      <div className="flex items-center gap-2.5 rounded-2xl bg-subtle p-3.5">
        <Icon icon={Idea01Icon} size={16} className="shrink-0 text-accent-fg" />
        <p className="text-[13.5px] text-fg-muted" aria-live="polite">
          {fromJd ? "Sen found these in the job description." : `No job description, so these are the usual skills for a ${roleName.toLowerCase()}.`}
        </p>
      </div>

      <div className="mt-4 flex min-h-9 flex-wrap gap-2" aria-label="Skills Sen will judge">
        {skills.map((s) => (
          <span key={s} className="iv-pop inline-flex h-9 items-center gap-1 rounded-lg bg-accent-soft pl-3 pr-1 text-[13px] font-medium text-accent-fg">
            {s}
            <button type="button" onClick={() => onChange(skills.filter((x) => x !== s))} aria-label={`Remove ${s}`} className="grid size-7 place-items-center rounded-md hover:bg-panel/60">
              <Icon icon={Cancel01Icon} size={12} strokeWidth={2.2} />
            </button>
          </span>
        ))}
        {skills.length === 0 && <span className="text-[13px] text-fg-subtle">Add at least two skills below.</span>}
      </div>

      <label className="mt-4 block">
        <span className="sr-only">Add a skill</span>
        <span className="flex items-center gap-2 rounded-xl border border-line bg-panel px-3 transition-colors focus-within:border-accent">
          <Icon icon={Search01Icon} size={16} className="text-fg-subtle" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && q.trim()) {
                e.preventDefault();
                add(matches[0] && matches.length === 1 ? matches[0] : q.trim());
              }
            }}
            placeholder="Add a skill, e.g. Kubernetes"
            className="h-11 w-full bg-transparent text-[14px] text-fg outline-none placeholder:text-fg-subtle"
          />
        </span>
      </label>

      {query ? (
        <ul role="listbox" aria-label="Matching skills" className="iv-rise mt-2 overflow-hidden rounded-xl border border-line bg-panel">
          {matches.map((m) => (
            <li key={m}>
              <button type="button" role="option" aria-selected={false} onClick={() => add(m)} className="flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left text-[14px] font-medium text-fg transition-colors hover:bg-hover">
                <Icon icon={Add01Icon} size={13} className="text-fg-subtle" /> {m}
              </button>
            </li>
          ))}
          {!exactAny && (
            <li>
              <button type="button" role="option" aria-selected={false} onClick={() => add(q)} className={cn("flex w-full items-center gap-2.5 px-3.5 py-2.5 text-left transition-colors hover:bg-hover", matches.length > 0 && "border-t border-line")}>
                <span className="grid size-6 place-items-center rounded-md bg-accent-soft text-accent-fg">
                  <Icon icon={Add01Icon} size={13} />
                </span>
                <span className="min-w-0 truncate text-[14px] font-medium text-fg">Add &ldquo;{q.trim()}&rdquo;</span>
                <span className="ml-auto shrink-0 text-[12px] text-fg-subtle">Custom skill</span>
              </button>
            </li>
          )}
        </ul>
      ) : (
        suggested.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-[12px] font-semibold uppercase tracking-[0.07em] text-fg-subtle">Suggested</p>
            <div className="flex flex-wrap gap-2">
              {suggested.map((x) => (
                <button key={x} type="button" onClick={() => add(x)} className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-[13.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
                  <Icon icon={Add01Icon} size={12} strokeWidth={1.8} /> {x}
                </button>
              ))}
            </div>
          </div>
        )
      )}
      {skills.length === 1 && <p className="mt-3 text-[13px] text-danger">Add one more skill to continue.</p>}
    </div>
  );
}

/** Create flow: one question per screen, then Sen takes over. */
export function Wizard({ draft, setDraft, onCancel, onCreate }: { draft: Draft; setDraft: (d: Draft) => void; onCancel: () => void; onCreate: () => void }) {
  const [i, setI] = useState(0);
  const step = ORDER[i];
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setDraft({ ...draft, [k]: v });
  const family = familyFor(draft.role, draft.jd);
  const skills = draft.picked ?? extractSkills(draft.jd, family);
  const roleName = draft.role.trim() || "this role";
  const [q, setQ] = useState("");
  const mins = LENGTHS.find((l) => l.id === draft.count)?.mins ?? 20;
  const last = step === "review";
  const blocked = (step === "skills" && skills.length < 2) || (step === "role" && !draft.role.trim());

  const onJd = (jd: string) => setDraft({ ...draft, jd, picked: null });
  const next = () => (last ? onCreate() : setI(i + 1));

  return (
    <div className="mx-auto w-full max-w-[640px] px-4 py-6 sm:px-6 lg:py-10">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-[12px] font-semibold uppercase tracking-[0.07em] text-accent-fg tabular-nums">Step {i + 1} of {ORDER.length}</p>
        <button type="button" onClick={onCancel} aria-label="Close" className="grid size-8 place-items-center rounded-lg text-fg-muted hover:bg-hover hover:text-fg">
          <Icon icon={Cancel01Icon} size={16} />
        </button>
      </div>

      <div className="flex gap-1" role="progressbar" aria-valuemin={1} aria-valuemax={ORDER.length} aria-valuenow={i + 1} aria-label="Create interview progress">
        {ORDER.map((s, n) => (
          <span key={s} className={cn("h-1.5 flex-1 rounded-full transition-colors", n <= i ? "bg-accent" : "bg-accent/15")} />
        ))}
      </div>

      <section key={step} className="iv-rise mt-6 rounded-3xl border border-line bg-panel p-5 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.03em] text-fg sm:text-[26px]">{TITLE[step].q}</h1>
            <p className="mt-1.5 text-[14px] text-fg-muted">{TITLE[step].hint}</p>
          </div>
          <SenOrb size={40} state={last ? "cheer" : "idle"} />
        </div>

        <div className="mt-6">
          {step === "role" && <RolePicker value={draft.role} q={q} setQ={setQ} onPick={(label) => setDraft({ ...draft, role: label, picked: null })} />}

          {step === "level" && (
            <div className="space-y-5">
              <div role="radiogroup" aria-label="Level" className="space-y-2.5">
                {LEVELS.map((l) => (
                  <Option key={l.id} on={draft.level === l.id} onClick={() => set("level", l.id)} title={l.label} hint={l.id === "intern" ? "Bar 60 out of 100" : l.id === "newgrad" ? "Bar 70 out of 100" : "Bar 78 out of 100"} />
                ))}
              </div>
              <label className="block">
                <Label>Company (optional)</Label>
                <span className="flex items-center rounded-xl border border-line bg-panel transition-colors focus-within:border-accent">
                  <input value={draft.company} onChange={(e) => set("company", e.target.value)} placeholder="e.g. Razorpay" className="h-11 w-full bg-transparent px-3 text-[14px] text-fg outline-none placeholder:text-fg-subtle" />
                </span>
              </label>
            </div>
          )}

          {step === "jd" && (
            <div>
              <label className="block">
                <span className="sr-only">Job description</span>
                <span className="block rounded-xl border border-line bg-panel transition-colors focus-within:border-accent">
                  <textarea value={draft.jd} onChange={(e) => onJd(e.target.value)} rows={8} placeholder="Paste the job description here." className="w-full resize-none bg-transparent px-3 py-2.5 text-[14px] leading-relaxed text-fg outline-none placeholder:text-fg-subtle" />
                </span>
              </label>
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                <button type="button" onClick={() => onJd(SAMPLE_JD[family])} className="text-[13px] font-medium text-accent-fg hover:underline">
                  No JD yet? Use a sample for this role
                </button>
                <span className="text-[12px] tabular-nums text-fg-subtle">{draft.jd.trim() ? `${draft.jd.trim().split(/\s+/).length} words` : ""}</span>
              </div>
            </div>
          )}

          {step === "skills" && <SkillPicker skills={skills} family={family} fromJd={!!draft.jd.trim()} roleName={roleName} onChange={(v) => set("picked", v)} />}

          {step === "style" && (
            <div className="space-y-5">
              <div>
                <Label>Focus</Label>
                <div role="radiogroup" aria-label="Focus" className="grid grid-cols-3 gap-2">
                  {([["mixed", "Mixed"], ["technical", "Technical"], ["behavioral", "Behavioral"]] as [Focus, string][]).map(([id, l]) => (
                    <button key={id} type="button" role="radio" aria-checked={draft.focus === id} onClick={() => set("focus", id)} className={cn("h-11 rounded-xl border text-[14px] font-medium transition-colors", draft.focus === id ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:bg-hover")}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Length</Label>
                <div role="radiogroup" aria-label="Length" className="grid grid-cols-3 gap-2">
                  {LENGTHS.map((l) => (
                    <button key={l.id} type="button" role="radio" aria-checked={draft.count === l.id} onClick={() => set("count", l.id)} className={cn("rounded-xl border py-2 text-center transition-colors", draft.count === l.id ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:bg-hover")}>
                      <span className="block text-[14px] font-medium tabular-nums">{l.id} questions</span>
                      <span className="block text-[12px] tabular-nums opacity-70">{l.mins} min</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <Label>Sen&apos;s style</Label>
                <div role="radiogroup" aria-label="Sen's style" className="space-y-2">
                  {STYLES.map((s) => (
                    <Option key={s.id} on={draft.style === s.id} onClick={() => set("style", s.id)} title={s.label} hint={s.hint} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === "review" && (
            <dl className="space-y-2">
              {[
                ["Role", `${draft.role.trim()}${draft.company.trim() ? ` at ${draft.company.trim()}` : ""}`],
                ["Level", LEVELS.find((l) => l.id === draft.level)!.label],
                ["Job description", draft.jd.trim() ? `${draft.jd.trim().split(/\s+/).length} words` : "Skipped"],
                ["Skills", skills.join(", ")],
                ["Format", `${draft.count} questions, about ${mins} min, ${draft.focus}, ${draft.style} Sen`],
              ].map(([k, v], n) => (
                <div key={k} className="iv-rise flex items-start justify-between gap-4 rounded-xl bg-subtle px-4 py-3" style={{ ["--i" as string]: n }}>
                  <dt className="text-[13px] text-fg-muted">{k}</dt>
                  <dd className="max-w-[60%] text-right text-[14px] font-medium text-fg">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <div className="mt-7 flex items-center justify-between gap-3">
          <button type="button" onClick={() => (i === 0 ? onCancel() : setI(i - 1))} className="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-[14.5px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg">
            <Icon icon={ArrowLeft01Icon} size={16} /> {i === 0 ? "Cancel" : "Previous"}
          </button>
          <div className="flex items-center gap-3">
            {step === "jd" && !draft.jd.trim() && <span className="hidden text-[12.5px] text-fg-subtle sm:inline">Optional</span>}
            <button type="button" disabled={blocked} onClick={next} className="btn-primary inline-flex h-11 items-center gap-2 rounded-xl px-5 text-[14.5px] font-semibold">
              {last ? "Create interview" : step === "jd" && !draft.jd.trim() ? "Skip" : "Continue"} <Icon icon={last ? Target01Icon : ArrowRight01Icon} size={16} />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
