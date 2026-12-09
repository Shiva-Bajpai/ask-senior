"use client";

import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, CommandLineIcon, FilterHorizontalIcon, Search01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { COMPANIES, PROBLEMS, TOPICS, type Difficulty } from "@/lib/practice/data";
import { useIsNew } from "@/lib/home-state";
import { useAttempted, useSolved } from "@/lib/practice/store";
import { Icon, popoverPanel, SenMark } from "../ui";
import { CompanyLogo } from "./company-logo";
import { TopicArt } from "./topic-art";
import { DiffBadge, Dropdown, StatusMark } from "./controls";

type Diff = "all" | Difficulty;
type Status = "all" | "solved" | "attempted" | "todo";
type Sort = "default" | "easy" | "hard" | "acc";

const DIFF_ORDER: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
const PAGE_SIZE = 10;

/** Page numbers to show; 0 is a gap. Every page when there are few, otherwise the ends and the neighbours of the current one. */
function pageList(page: number, pages: number): number[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i + 1);
  const keep = new Set([1, 2, pages - 1, pages, page - 1, page, page + 1]);
  const out: number[] = [];
  for (let n = 1; n <= pages; n++) {
    if (!keep.has(n)) continue;
    const prev = out[out.length - 1];
    if (prev && n - prev === 2) out.push(prev + 1); // one hidden page: just show it
    else if (prev && n - prev > 2) out.push(0);
    out.push(n);
  }
  return out;
}
const COLS = "sm:grid-cols-[22px_minmax(0,1fr)_92px_88px_96px_76px]";

const n2 = (v: number) => Math.round(v * 100) / 100;
const EMPTY_WEEK = ["M", "T", "W", "T", "F", "S", "Today"].map((d) => ({ d, n: 0 }));
const SAMPLE_WEEK = [
  { d: "M", n: 1 },
  { d: "T", n: 2 },
  { d: "W", n: 0 },
  { d: "T", n: 3 },
  { d: "F", n: 1 },
  { d: "S", n: 2 },
  { d: "Today", n: 1 },
];

function Ring({ solved }: { solved: ReadonlySet<string> }) {
  const total = PROBLEMS.length;
  const ORDER: Record<Difficulty, number> = { Easy: 0, Medium: 1, Hard: 2 };
  const COLOR: Record<Difficulty, string> = { Easy: "var(--success)", Medium: "var(--streak)", Hard: "var(--danger)" };
  const done = PROBLEMS.filter((p) => solved.has(p.id)).sort((a, b) => ORDER[a.diff] - ORDER[b.diff]);
  const C = 74;
  return (
    <div className="relative size-[148px] shrink-0" role="img" aria-label={`${done.length} of ${total} problems solved`}>
      <svg viewBox="0 0 148 148" className="size-full" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => {
          const a = ((i * 360) / total - 90) * (Math.PI / 180);
          const lit = i < done.length;
          return (
            <line
              key={i}
              x1={n2(C + 56 * Math.cos(a))}
              y1={n2(C + 56 * Math.sin(a))}
              x2={n2(C + 69 * Math.cos(a))}
              y2={n2(C + 69 * Math.sin(a))}
              stroke={lit ? COLOR[done[i].diff] : "var(--line-strong)"}
              strokeOpacity={lit ? 1 : 0.55}
              strokeWidth="3.4"
              strokeLinecap="round"
            />
          );
        })}
        <circle cx={C} cy={C} r="46" fill="var(--subtle)" />
        <circle cx={C} cy={C} r="46" fill="none" stroke="var(--line)" />
      </svg>
      <div className="absolute inset-0 grid place-content-center text-center">
        <span className="text-[34px] font-semibold leading-none tabular-nums tracking-[-0.045em] text-fg">{done.length}</span>
        <span className="mt-1.5 text-[11.5px] text-fg-subtle">of {total} solved</span>
      </div>
    </div>
  );
}

function Companies({ names }: { names: string[] }) {
  return (
    <span className="flex items-center" title={names.join(", ")}>
      <span className="flex -space-x-1.5">
        {names.slice(0, 3).map((n) => (
          <CompanyLogo key={n} name={n} size={26} />
        ))}
      </span>
      {names.length > 3 && <span className="ml-1.5 text-[12px] tabular-nums text-fg-subtle">+{names.length - 3}</span>}
    </span>
  );
}

function FiltersMenu({ diff, setDiff, topic, setTopic, company, setCompany }: { diff: Diff; setDiff: (v: Diff) => void; topic: string; setTopic: (v: string) => void; company: string; setCompany: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const down = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const active = [diff, topic, company].filter((v) => v !== "all").length;
  const chip = (on: boolean, label: string, onClick: () => void) => (
    <button key={label} type="button" aria-pressed={on} onClick={onClick} className={cn("h-7 rounded-full border px-3 text-[12.5px] font-medium transition-colors", on ? "border-accent bg-accent-soft text-accent-fg" : "border-line text-fg-muted hover:border-line-strong hover:text-fg")}>
      {label}
    </button>
  );
  return (
    <div ref={ref} className="relative">
      <button type="button" aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)} className={cn("inline-flex h-10 items-center gap-2 rounded-lg border bg-panel px-3.5 text-[13.5px] font-medium transition-colors hover:border-line-strong", active ? "border-accent text-accent-fg" : "border-line text-fg")}>
        <Icon icon={FilterHorizontalIcon} size={15} />
        Filters
        {active > 0 && <span className="grid size-5 place-items-center rounded-full bg-accent text-[11px] font-semibold text-on-accent">{active}</span>}
      </button>
      {open && (
        <div role="dialog" aria-label="Filters" className={cn(popoverPanel, "right-0 top-full mt-1.5 w-[min(400px,calc(100vw-2rem))] p-4")}>
          <p className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Difficulty</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{(["Easy", "Medium", "Hard"] as const).map((d) => chip(diff === d, d, () => setDiff(diff === d ? "all" : d)))}</div>
          <p className="mt-4 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Topic</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{TOPICS.map((t) => chip(topic === t, t, () => setTopic(topic === t ? "all" : t)))}</div>
          <p className="mt-4 text-[11.5px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">Company</p>
          <div className="mt-2 flex flex-wrap gap-1.5">{COMPANIES.map((c) => chip(company === c, c, () => setCompany(company === c ? "all" : c)))}</div>
          <div className="mt-4 flex justify-between border-t border-line pt-3">
            <button type="button" onClick={() => { setDiff("all"); setTopic("all"); setCompany("all"); }} disabled={!active} className="text-[12.5px] font-medium text-fg-subtle hover:text-fg disabled:opacity-40">Reset</button>
            <button type="button" onClick={() => setOpen(false)} className="h-8 rounded-lg btn-primary px-3.5 text-[12.5px] font-semibold">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function ProblemsView() {
  const solved = useSolved();
  const isNew = useIsNew();
  const attempted = useAttempted();
  const WEEK = isNew ? EMPTY_WEEK : SAMPLE_WEEK;
  const [q, setQ] = useState("");
  const [diff, setDiff] = useState<Diff>("all");
  const [topic, setTopic] = useState("all");
  const [company, setCompany] = useState("all");
  const [status, setStatus] = useState<Status>("all");
  const [sort, setSort] = useState<Sort>("default");

  const stateOf = (id: string) => (solved.has(id) ? "solved" : attempted(id) ? "attempted" : "todo") as "solved" | "attempted" | "todo";

  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = PROBLEMS.filter((p) => {
      if (diff !== "all" && p.diff !== diff) return false;
      if (topic !== "all" && p.topic !== topic) return false;
      if (company !== "all" && !p.companies.includes(company)) return false;
      if (status !== "all" && stateOf(p.id) !== status) return false;
      return !needle || `${p.title} ${p.topic} ${p.pattern} ${p.companies.join(" ")}`.toLowerCase().includes(needle);
    });
    if (sort === "easy") list.sort((a, b) => DIFF_ORDER[a.diff] - DIFF_ORDER[b.diff]);
    if (sort === "hard") list.sort((a, b) => DIFF_ORDER[b.diff] - DIFF_ORDER[a.diff]);
    if (sort === "acc") list.sort((a, b) => b.acc - a.acc);
    return list;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, diff, topic, company, status, sort, solved]);

  // 10 problems a page. Changing any filter, search or sort takes you back to page 1.
  const filterKey = [q, diff, topic, company, status, sort].join("|");
  const [paged, setPaged] = useState({ key: filterKey, n: 1 });
  const pages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const page = Math.min(paged.key === filterKey ? paged.n : 1, pages);
  const goTo = (n: number) => setPaged({ key: filterKey, n: Math.max(1, Math.min(pages, n)) });
  const pageRows = rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const filtering = q || diff !== "all" || topic !== "all" || company !== "all" || status !== "all";
  const clear = () => {
    setQ("");
    setDiff("all");
    setTopic("all");
    setCompany("all");
    setStatus("all");
  };

  const total = PROBLEMS.length;
  const done = PROBLEMS.filter((p) => solved.has(p.id)).length;
  const byDiff = (["Easy", "Medium", "Hard"] as const).map((d) => ({
    d,
    done: PROBLEMS.filter((p) => p.diff === d && solved.has(p.id)).length,
    total: PROBLEMS.filter((p) => p.diff === d).length,
  }));

  const topicStats = TOPICS.map((t) => {
    const all = PROBLEMS.filter((p) => p.topic === t);
    return { t, done: all.filter((p) => solved.has(p.id)).length, total: all.length };
  });
  const weakest = [...topicStats].filter((x) => PROBLEMS.some((p) => p.topic === x.t && p.diff === "Medium" && !solved.has(p.id))).sort((a, b) => a.done / a.total - b.done / b.total)[0];
  const firstEasy = PROBLEMS.find((p) => p.diff === "Easy" && !solved.has(p.id));
  const pick = isNew ? firstEasy : weakest ? PROBLEMS.find((p) => p.topic === weakest.t && p.diff === "Medium" && !solved.has(p.id)) : undefined;

  return (
    <div className="mx-auto w-full max-w-[1120px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-[28px] font-semibold leading-tight tracking-[-0.035em] text-fg">Problems</h1>
          <p className="mt-1.5 max-w-[60ch] text-[14.5px] leading-relaxed text-fg-muted">Practice by pattern, filter by the company you are preparing for, and keep an eye on what is still untouched.</p>
        </div>
        <Link href="/practice/playground" className="inline-flex h-9 items-center gap-2 rounded-xl border border-line px-3.5 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
          <Icon icon={CommandLineIcon} size={15} /> Open playground
        </Link>
      </header>

      <section aria-label="Your progress" className="relative mt-6 overflow-hidden rounded-2xl border border-line bg-panel">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_130%_at_0%_0%,var(--accent-soft),transparent_65%)] opacity-60" />
        <div className="relative grid gap-6 p-5 sm:p-6 md:grid-cols-[auto_minmax(0,1fr)_auto] md:items-center md:gap-8">
          <div className="flex items-center gap-5">
            <Ring solved={solved} />
            <div className="md:hidden">
              <p className="text-[13px] text-fg-muted">{done === 0 ? "Nothing solved yet. Start with one easy problem." : `Keep going, you are ${Math.round((done / total) * 100)}% through the list.`}</p>
            </div>
          </div>

          <div className="min-w-0 md:border-l md:border-line md:pl-8">
            <p className="hidden text-[13.5px] font-medium text-fg md:block">{done === 0 ? "Your list is waiting. Solve one to light up the ring." : `${Math.round((done / total) * 100)}% of the list solved`}</p>
            <dl className="grid grid-cols-3 gap-4 md:mt-3.5">
              {byDiff.map((x) => (
                <div key={x.d}>
                  <dt className="flex items-center gap-1.5 text-[12.5px] font-medium text-fg-muted">
                    <span className={cn("size-2 rounded-full", x.d === "Easy" ? "bg-success" : x.d === "Medium" ? "bg-streak" : "bg-danger")} />
                    {x.d}
                  </dt>
                  <dd className="mt-1 text-[22px] font-semibold tabular-nums tracking-[-0.025em] text-fg">
                    {x.done}
                    <span className="text-[14px] font-medium text-fg-subtle"> / {x.total}</span>
                  </dd>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                    <div className={cn("h-full rounded-full", x.d === "Easy" ? "bg-success" : x.d === "Medium" ? "bg-streak" : "bg-danger")} style={{ width: `${(x.done / x.total) * 100}%` }} />
                  </div>
                </div>
              ))}
            </dl>
          </div>

          <div className="md:border-l md:border-line md:pl-8">
            <p className="text-[12.5px] text-fg-subtle"><span className="text-[18px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{WEEK.reduce((a, w) => a + w.n, 0)}</span> solved this week</p>
            <div className="mt-3 flex h-[44px] items-end gap-1.5" role="img" aria-label={"Solved per day: " + WEEK.map((w) => `${w.d} ${w.n}`).join(", ")}>
              {WEEK.map((w, i) => (
                <span key={i} title={`${w.n} solved`} style={{ height: `${Math.max(8, (w.n / 3) * 100)}%` }} className={cn("w-4 rounded-[5px]", i === WEEK.length - 1 ? "bg-accent" : w.n ? "bg-line-strong" : "bg-subtle")} />
              ))}
            </div>
            <div className="mt-1.5 flex gap-1.5" aria-hidden="true">
              {WEEK.map((w, i) => (
                <span key={i} className={cn("w-4 text-center text-[10px] font-medium", i === WEEK.length - 1 ? "text-accent-fg" : "text-fg-subtle")}>{w.d === "Today" ? "•" : w.d}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_296px]">
        <div className="min-w-0">
          <div role="tablist" aria-label="Status" className="flex gap-1 border-b border-line">
            {(
              [
                ["all", "All", total],
                ["todo", "To do", PROBLEMS.filter((p) => stateOf(p.id) === "todo").length],
                ["attempted", "Attempted", PROBLEMS.filter((p) => stateOf(p.id) === "attempted").length],
                ["solved", "Solved", done],
              ] as [Status, string, number][]
            ).map(([id, label, n]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={status === id}
                onClick={() => setStatus(id)}
                className={cn("relative inline-flex h-10 items-center gap-2 px-3 text-[13.5px] font-medium transition-colors", status === id ? "text-fg" : "text-fg-subtle hover:text-fg")}
              >
                {label}
                <span className="text-[12px] tabular-nums text-fg-subtle">{n}</span>
                {status === id && <span className="absolute inset-x-1.5 -bottom-px h-0.5 rounded-full bg-fg" />}
              </button>
            ))}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <label className="relative block min-w-[200px] flex-1">
              <span className="sr-only">Search problems</span>
              <Icon icon={Search01Icon} size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-fg-subtle" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, topic or company" className="h-10 w-full rounded-lg border border-line bg-panel pl-10 pr-3 text-[13.5px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none" />
            </label>
            <FiltersMenu diff={diff} setDiff={setDiff} topic={topic} setTopic={setTopic} company={company} setCompany={setCompany} />
            <Dropdown label="Sort" radius="rounded-lg" value={sort} onChange={setSort} width={190} options={[{ id: "default", label: "Default" }, { id: "easy", label: "Easiest first" }, { id: "hard", label: "Hardest first" }, { id: "acc", label: "Acceptance" }]} />
          </div>

          {filtering && (
            <div className="mt-3 flex flex-wrap items-center gap-1.5 px-0.5">
              {([["Difficulty", diff, () => setDiff("all")], ["Topic", topic, () => setTopic("all")], ["Company", company, () => setCompany("all")]] as [string, string, () => void][])
                .filter(([, v]) => v !== "all")
                .map(([k, v, off]) => (
                  <button key={k} type="button" onClick={off} aria-label={`Remove ${k} filter ${v}`} className="inline-flex h-7 items-center gap-1.5 rounded-full border border-accent/40 bg-accent-soft px-2.5 text-[12px] font-medium text-accent-fg transition-colors hover:border-accent">
                    <span className="text-accent-fg/70">{k}:</span> {v}
                    <Icon icon={Cancel01Icon} size={11} strokeWidth={2.6} />
                  </button>
                ))}
              <button type="button" onClick={clear} className="px-1.5 text-[12px] font-medium text-fg-subtle hover:text-fg">Clear all</button>
            </div>
          )}

          <section aria-label="Problem list" className={cn("overflow-hidden rounded-xl border border-line bg-panel", filtering ? "mt-2.5" : "mt-4")}>
            <div className={cn("hidden items-center gap-3 border-b border-line px-4 py-2.5 text-[12.5px] font-medium text-fg-subtle sm:grid", COLS)}>
              <span className="sr-only">Status</span>
              <span className="col-start-2">Problem</span>
              <span>Difficulty</span>
              <span>Acceptance</span>
              <span className="hidden md:block">Asked by</span>
              <span className="text-center">Action</span>
            </div>

            {rows.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-[14.5px] font-medium text-fg">No problems match</p>
                <p className="mx-auto mt-1 max-w-[38ch] text-[13px] text-fg-muted">Loosen a filter or clear them all to see the full list again.</p>
                <button type="button" onClick={clear} className="mt-4 inline-flex h-8 items-center rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted hover:bg-hover hover:text-fg">Clear filters</button>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {pageRows.map((p) => (
                  <li key={p.id} className={cn("group grid grid-cols-[22px_minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 transition-colors hover:bg-subtle/40", COLS)}>
                    <StatusMark state={stateOf(p.id)} />
                    <div className="min-w-0">
                      <Link href={`/practice/problems/${p.id}`} className="block truncate text-[14px] font-medium text-fg hover:text-accent-fg">{p.title}</Link>
                      <p className="mt-0.5 flex items-center gap-2 truncate text-[12.5px] text-fg-subtle">
                        <span className="sm:hidden"><DiffBadge d={p.diff} /></span>
                        <span className="truncate">{p.topic}</span>
                        <span className="hidden shrink-0 rounded-md bg-subtle px-1.5 py-0.5 text-[11.5px] font-medium text-fg-muted sm:inline">{p.pattern}</span>
                      </p>
                    </div>
                    <span className="hidden sm:block"><DiffBadge d={p.diff} /></span>
                    <span className="hidden sm:block">
                      <span className="block text-[13px] tabular-nums text-fg-muted">{p.acc}%</span>
                      <span className="mt-1 block h-1 w-9 overflow-hidden rounded-full bg-subtle" aria-hidden="true"><span className="block h-full rounded-full bg-fg-subtle/60" style={{ width: `${p.acc}%` }} /></span>
                    </span>
                    <span className="hidden md:block"><Companies names={p.companies} /></span>
                    <Link href={`/practice/problems/${p.id}`} className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-line px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
                      {stateOf(p.id) === "solved" ? "Review" : stateOf(p.id) === "attempted" ? "Resume" : "Solve"}
                    </Link>
                  </li>
                ))}
              </ul>
            )}

            {rows.length > PAGE_SIZE && (
              <nav aria-label="Pagination" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-t border-line px-4 py-3.5">
                <p className="text-[13px] text-fg-subtle">
                  Showing <span className="font-medium tabular-nums text-fg">{(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, rows.length)}</span> of <span className="tabular-nums">{rows.length}</span>
                </p>
                <div className="flex items-center gap-1.5">
                  <button type="button" onClick={() => goTo(page - 1)} disabled={page === 1} aria-label="Previous page" className="inline-flex h-9 items-center gap-1 rounded-xl border border-line pl-2 pr-3 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg disabled:pointer-events-none disabled:opacity-40">
                    <Icon icon={ArrowLeft01Icon} size={15} /> <span className="hidden sm:inline">Previous</span>
                  </button>
                  <ol className="flex items-center gap-1">
                    {pageList(page, pages).map((n, i) =>
                      n === 0 ? (
                        <li key={`gap${i}`} aria-hidden="true" className="grid h-9 w-6 place-items-center text-[13px] leading-none text-fg-subtle">
                          …
                        </li>
                      ) : (
                        <li key={n}>
                          <button
                            type="button"
                            onClick={() => goTo(n)}
                            aria-label={`Page ${n}`}
                            aria-current={n === page ? "page" : undefined}
                            className={cn("grid h-9 min-w-9 place-items-center rounded-xl px-2 text-[13.5px] font-medium tabular-nums transition-colors", n === page ? "btn-primary" : "text-fg-muted hover:bg-hover hover:text-fg")}
                          >
                            {n}
                          </button>
                        </li>
                      ),
                    )}
                  </ol>
                  <button type="button" onClick={() => goTo(page + 1)} disabled={page === pages} aria-label="Next page" className="inline-flex h-9 items-center gap-1 rounded-xl border border-line pl-3 pr-2 text-[13px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg disabled:pointer-events-none disabled:opacity-40">
                    <span className="hidden sm:inline">Next</span> <Icon icon={ArrowRight01Icon} size={15} />
                  </button>
                </div>
              </nav>
            )}
          </section>
        </div>

        <aside className="flex flex-col gap-4" aria-label="Suggestions">
          {pick && (isNew || weakest) && (
            <section className="ai-gradient-bg rounded-2xl p-px shadow-raised">
              <div className="rounded-[15px] bg-panel p-4">
                <p className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.06em] text-fg-subtle">
                  <SenMark size={22} /> Sen suggests
                </p>
                <h2 className="mt-3.5 text-[17px] font-semibold leading-snug tracking-[-0.02em] text-fg">{pick.title}</h2>
                <p className="mt-2 flex items-center gap-2 text-[12.5px] text-fg-subtle"><DiffBadge d={pick.diff} /> {pick.pattern}</p>
                <p className="mt-3 rounded-xl bg-subtle px-3 py-2.5 text-[12.5px] leading-relaxed text-fg-muted">
                  <span className="font-medium text-fg">Why this one: </span>
                  {isNew || !weakest ? `A gentle first problem in ${pick.topic}. No pressure, and Sen is here if you get stuck.` : `${weakest.done} of ${weakest.total} solved in ${weakest.t}, your least practised topic.`}
                </p>
                <Link href={`/practice/problems/${pick.id}`} className="mt-3.5 inline-flex h-9 w-full items-center justify-center gap-2 rounded-xl btn-primary text-[13.5px] font-semibold">
                  Solve it <Icon icon={ArrowRight01Icon} size={15} />
                </Link>
              </div>
            </section>
          )}

          <section className="rounded-2xl border border-line bg-panel p-4">
            <div className="flex items-baseline justify-between"><h2 className="text-[13.5px] font-semibold text-fg">By topic</h2><span className="text-[11.5px] text-fg-subtle">{isNew ? "All untouched" : "Weakest first"}</span></div>
            <ul className="mt-3 flex flex-col gap-3">
              {[...topicStats].sort((a, b) => a.done / a.total - b.done / b.total).map((x, i) => (
                <li key={x.t}>
                  <button type="button" onClick={() => setTopic(topic === x.t ? "all" : x.t)} className="block w-full text-left">
                    <span className="flex items-baseline justify-between gap-2 text-[13px]">
                      <span className={cn("flex min-w-0 items-center gap-2.5 truncate", topic === x.t ? "font-semibold text-fg" : "text-fg-muted")}><TopicArt topic={x.t} size={22} />{x.t}{i === 0 && !isNew && <span className="rounded bg-streak/15 px-1.5 py-px text-[10px] font-semibold uppercase tracking-[0.04em] text-streak">Focus</span>}</span>
                      <span className="shrink-0 text-[12px] tabular-nums text-fg-subtle">{x.done}/{x.total}</span>
                    </span>
                    <span className="mt-1.5 block h-1 overflow-hidden rounded-full bg-subtle" aria-hidden="true">
                      <span className="block h-full rounded-full bg-accent" style={{ width: `${(x.done / x.total) * 100}%` }} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>
    </div>
  );
}
