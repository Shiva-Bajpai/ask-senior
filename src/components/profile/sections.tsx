"use client";

import {
  Add01Icon,
  Alert02Icon,
  ArrowUpRight01Icon,
  Cancel01Icon,
  RefreshIcon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/cn";
import { siCodechef, siCodeforces, siLeetcode } from "simple-icons";
import { Icon, VerifiedBadge } from "../ui";
import { Card, smallButton } from "../card";
import { CertIcon } from "./cert-icon";
import {
  certificates,
  completeness,
  platforms,
  type Platform,
} from "./data";
import { EmptyCard, IfNew } from "./fresh";

const UNLINKED: Platform[] = platforms.map((p) => ({ id: p.id, name: p.name, logo: p.logo, status: "unlinked" as const }));

export function PlatformsCard() {
  return (
    <IfNew empty={<PlatformsList list={UNLINKED} />}>
      <PlatformsList list={platforms} />
    </IfNew>
  );
}

function PlatformsList({ list }: { list: Platform[] }) {
  // Handles the learner links in this session. A real sync would verify them against the platform.
  const [linked, setLinked] = useState<Record<string, string>>({});
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");

  const submit = (e: FormEvent, id: string) => {
    e.preventDefault();
    const handle = draft.trim().replace(/^@/, "");
    if (!handle) return;
    setLinked((l) => ({ ...l, [id]: handle }));
    setEditing(null);
    setDraft("");
  };

  return (
    <Card title="Coding platforms" subtitle="Verified handles, synced daily">
      <ul className="-mx-1 flex flex-col">
        {list.map((p) => {
          const mine = linked[p.id];
          const isLinked = p.status !== "unlinked" || !!mine;
          const open = editing === p.id;
          return (
            <li key={p.id} className="rounded-xl px-1 py-2.5">
              <div className="flex items-center gap-3">
                <PlatformLogo logo={p.logo} />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-[13.5px] font-medium text-fg">
                    {p.name}
                    {p.status === "synced" && <VerifiedBadge size={15} label={`Verified ${p.name} handle`} />}
                  </p>
                  <p className="truncate text-[12px] text-fg-subtle">{p.handle ? `@${p.handle}` : mine ? `@${mine}` : "Not linked yet"}</p>
                </div>
                {!isLinked ? (
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => {
                      setEditing(open ? null : p.id);
                      setDraft("");
                    }}
                    className={smallButton}
                  >
                    <Icon icon={open ? Cancel01Icon : Add01Icon} size={13} />
                    {open ? "Cancel" : "Link"}
                  </button>
                ) : mine && p.status === "unlinked" ? (
                  <div className="flex items-center gap-2 text-right">
                    <p className="text-[12px] text-fg-subtle">Syncing…</p>
                    <button type="button" onClick={() => setLinked(({ [p.id]: _drop, ...rest }) => rest)} className="text-[12px] font-medium text-fg-muted hover:text-fg hover:underline">
                      Unlink
                    </button>
                  </div>
                ) : (
                  <div className="text-right">
                    <p className="text-[14px] font-semibold tabular-nums text-fg">{p.rating?.toLocaleString("en-IN")}</p>
                    <p className="text-[11.5px] tabular-nums text-fg-subtle">
                      {p.solved} solved · max {p.maxRating?.toLocaleString("en-IN")}
                    </p>
                  </div>
                )}
              </div>
              {open && (
                <form onSubmit={(e) => submit(e, p.id)} className="ml-12 mt-2.5 flex items-center gap-2">
                  <label className="relative block min-w-0 flex-1">
                    <span className="sr-only">{p.name} username</span>
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[13px] text-fg-subtle">@</span>
                    <input
                      autoFocus
                      value={draft}
                      onChange={(e) => setDraft(e.target.value)}
                      placeholder={`Your ${p.name} username`}
                      className="h-9 w-full rounded-lg border border-line bg-canvas pl-7 pr-3 text-[13px] text-fg placeholder:text-fg-subtle focus:border-line-strong focus:outline-none"
                    />
                  </label>
                  <button type="submit" disabled={!draft.trim()} className="h-9 rounded-lg px-3.5 text-[13px] font-semibold btn-primary disabled:cursor-not-allowed disabled:opacity-50">
                    Link
                  </button>
                </form>
              )}
              {p.status === "error" && (
                <div className="ml-12 mt-2 flex items-start gap-2 rounded-lg bg-danger/8 px-2.5 py-2 text-[12px] text-fg-muted">
                  <Icon icon={Alert02Icon} size={14} className="mt-px text-danger" />
                  <span className="flex-1">{p.note}</span>
                  <button type="button" className="inline-flex items-center gap-1 font-medium text-fg hover:underline">
                    <Icon icon={RefreshIcon} size={12} />
                    Retry
                  </button>
                </div>
              )}
              {p.status === "synced" && <p className="ml-12 mt-1 text-[11.5px] text-fg-subtle">{p.note}</p>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

const LOGOS = { leetcode: siLeetcode, codeforces: siCodeforces, codechef: siCodechef } as const;

function PlatformLogo({ logo }: { logo: keyof typeof LOGOS }) {
  const icon = LOGOS[logo];
  return (
    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-line bg-white">
      <svg width="20" height="20" viewBox="0 0 24 24" role="img" aria-label={icon.title}>
        <path d={icon.path} fill={`#${icon.hex}`} />
      </svg>
    </span>
  );
}

export function CertificatesCard() {
  return (
    <IfNew empty={<EmptyCard art="certificate" title="Certificates" subtitle="Each one has a public verification link" message="Finish a course or bootcamp track and your verifiable certificate shows up here." cta={{ label: "Browse bootcamps", href: "/learn/bootcamps" }} />}>
      <CertificatesList />
    </IfNew>
  );
}

function CertificatesList() {
  return (
    <Card title="Certificates" subtitle="Each one has a public verification link">
      <ul className="flex flex-col gap-2">
        {certificates.map((c) => (
          <li key={c.id}>
            <a
              href={`#verify-${c.id}`}
              className="group flex items-center gap-3 rounded-xl border border-line px-3 py-2.5 transition-colors hover:border-line-strong"
            >
              <CertIcon glyph={c.glyph} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13.5px] font-medium text-fg">{c.title}</span>
                <span className="block truncate text-[11.5px] text-fg-subtle">
                  {c.date} · ID {c.id}
                </span>
              </span>
              <Icon icon={ArrowUpRight01Icon} size={15} className="text-fg-subtle transition-colors group-hover:text-fg" />
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}

const NEW_COMPLETENESS = completeness.map((c) => ({ ...c, done: c.label === "Add your college" }));

export function CompletenessCard() {
  return (
    <IfNew empty={<CompletenessView items={NEW_COMPLETENESS} />}>
      <CompletenessView items={completeness} />
    </IfNew>
  );
}

function CompletenessView({ items: completeness }: { items: typeof import("./data").completeness }) {
  const done = completeness.filter((c) => c.done).length;
  const pct = Math.round((done / completeness.length) * 100);
  return (
    <Card
      title="Complete your profile"
      subtitle={pct === 100 ? "All set. Complete profiles show up first for recruiters." : "Recruiters see complete profiles first"}
      action={<span className="text-[13px] font-semibold tabular-nums text-fg">{pct}%</span>}
    >
      <div className="flex gap-1" aria-hidden="true">
        {completeness.map((c) => (
          <span key={c.label} className={cn("h-1.5 flex-1 rounded-full", c.done ? "bg-accent" : "bg-subtle")} />
        ))}
      </div>
      <ul className="mt-4 flex flex-col gap-2">
        {completeness.map((c) => (
          <li key={c.label} className="flex items-center gap-2.5 text-[13px]">
            <span
              className={cn(
                "grid size-[18px] shrink-0 place-items-center rounded-full",
                c.done ? "bg-accent text-white" : "border border-dashed border-line-strong",
              )}
            >
              {c.done && <Icon icon={Tick02Icon} size={11} strokeWidth={2.4} />}
            </span>
            <span className={cn("flex-1", c.done ? "text-fg-subtle line-through decoration-line-strong" : "font-medium text-fg")}>
              {c.label}
            </span>
            {!c.done && (
              <button type="button" className={smallButton}>
                Add
              </button>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
