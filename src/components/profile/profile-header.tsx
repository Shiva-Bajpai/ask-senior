"use client";

import {
  Building03Icon,
  Calendar03Icon,
  Copy01Icon,
  Github01Icon,
  Globe02Icon,
  Linkedin01Icon,
  LockIcon,
  Location01Icon,
  PencilEdit02Icon,
  Tick02Icon,
} from "@hugeicons/core-free-icons";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useIsNew } from "@/lib/home-state";
import { Icon, VerifiedBadge } from "../ui";
import { profile, ratingHistory, tierFor, tint } from "./data";
import { TierMark } from "./tier-mark";

const LINK_ICONS = { github: Github01Icon, linkedin: Linkedin01Icon, web: Globe02Icon };
const LINK_NAMES = { github: "GitHub", linkedin: "LinkedIn", web: "Website" };
const fmt = (n: number) => n.toLocaleString("en-IN");

export function ProfileHeader() {
  const [copied, setCopied] = useState(false);
  const [isPublic, setIsPublic] = useState(true);
  const p = profile;
  const isNew = useIsNew();
  const rating = ratingHistory[ratingHistory.length - 1].rating;
  const tier = isNew ? tierFor(0) : tierFor(rating);
  const url = `asksenior.in/u/${p.handle}`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`https://${url}`);
    } catch {
      return;
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <section aria-label="Profile" className="relative overflow-hidden rounded-2xl border border-line bg-panel">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-accent/[0.06] to-transparent" />

      <div className="relative flex flex-col gap-6 p-5 sm:p-7 md:flex-row md:items-start md:gap-7">
        <Image
          src={p.avatar}
          alt={p.name}
          width={88}
          height={88}
          sizes="88px"
          priority
          className="size-[88px] shrink-0 rounded-full object-cover ring-4 ring-panel shadow-[0_0_0_1px_var(--line),0_8px_24px_-8px_rgb(15_23_42/0.35)]"
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.03em] text-fg">{p.name}</h1>
            <VerifiedBadge size={17} label="Verified learner" />
            <ul className="ml-1.5 flex gap-1">
              {p.links.map((l) => (
                <li key={l.kind}>
                  <a
                    href={`https://${l.label}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={l.label}
                    aria-label={`${LINK_NAMES[l.kind]}: ${l.label}`}
                    className="grid size-7 place-items-center rounded-lg border border-line text-fg-muted transition-colors hover:border-line-strong hover:bg-subtle hover:text-fg"
                  >
                    <Icon icon={LINK_ICONS[l.kind]} size={14} />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-[13.5px] text-fg-muted">@{p.handle}</span>
            <span
              className="inline-flex items-center gap-1.5 rounded-md py-0.5 pl-1 pr-2 text-[12px] font-medium"
              style={{ background: tint(tier.color, 12), color: tier.ink }}
            >
              <TierMark tier={tier} size={18} />
              {tier.name}
              <span className="font-normal opacity-70">·</span>
              <span className="tabular-nums">{isNew ? "Unrated" : fmt(rating)}</span>
              <span className="font-normal opacity-70">·</span>
              <span className="tabular-nums">{isNew ? "Unranked" : `Rank #${fmt(p.globalRank)}`}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-md bg-success/10 px-2 py-0.5 text-[12px] font-medium text-success">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-success opacity-60 motion-reduce:animate-none" />
                <span className="relative inline-flex size-1.5 rounded-full bg-success" />
              </span>
              {p.openTo}
            </span>
          </div>

          <p className="mt-3.5 max-w-[62ch] text-[14px] leading-relaxed text-fg-muted">{p.bio}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-[13px] text-fg-muted">
            <span className="inline-flex items-center gap-1.5">
              <Icon icon={Building03Icon} size={15} className="text-fg-subtle" />
              {p.college} · {p.gradYear}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon icon={Location01Icon} size={15} className="text-fg-subtle" />
              {p.city}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Icon icon={Calendar03Icon} size={15} className="text-fg-subtle" />
              {isNew ? "Joined today" : p.joined}
            </span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 md:self-start">
          <Link
            href="/me/settings"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg btn-primary px-3 text-[13px] font-medium"
          >
            <Icon icon={PencilEdit02Icon} size={15} />
            Edit profile
          </Link>
          <button
            type="button"
            role="switch"
            aria-checked={isPublic}
            title={isPublic ? "Public: anyone with the link can view. Click to make private." : "Private: only you can see it. Click to make public."}
            onClick={() => setIsPublic((v) => !v)}
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-line-strong bg-panel px-2.5 text-[13px] font-medium text-fg transition-colors hover:bg-subtle"
          >
            <Icon icon={isPublic ? Globe02Icon : LockIcon} size={14} className="text-fg-subtle" />
            {isPublic ? "Public" : "Private"}
          </button>
          {isPublic && (
            <button
              type="button"
              onClick={copy}
              aria-label={copied ? "Link copied" : `Copy profile link, ${url}`}
              title={copied ? "Copied" : `Copy ${url}`}
              className="grid size-8 place-items-center rounded-lg border border-line-strong bg-panel text-fg-muted transition-colors hover:bg-subtle hover:text-fg"
            >
              <Icon icon={copied ? Tick02Icon : Copy01Icon} size={14} className={copied ? "text-success" : undefined} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
