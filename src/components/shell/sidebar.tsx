"use client";

import { Add01Icon, ArrowRight01Icon, Cancel01Icon, PlayIcon, Search01Icon, SidebarLeft01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { NAV, isActive, resolveRoute, type NavSection } from "@/lib/nav";
import { useHomeState, useIsNew } from "@/lib/home-state";
import { ago, useResumable } from "@/lib/learn2/resume";
import { MAX_PINS, usePins, type Pin } from "@/lib/pins";
import { toggleSidebar, useModKey, useSidebarMode } from "@/lib/preferences";
import { SenOrb } from "../learn2/sen-orb";
import { PinArt } from "../pin-art";
import { Icon, Kbd, LogoMark, Tip, iconButton } from "../ui";
import { useShell } from "./shell-context";
import { UserMenu } from "./user-menu";
import { WorkspaceSwitcher } from "./workspace-switcher";

const CONTINUE = {
  chapter: "Two pointers on sorted arrays",
  course: "Arrays & Hashing",
  position: "Ch. 4 of 12",
  progress: 62,
  minutesLeft: 12,
  checkpoints: { done: 2, total: 5 },
  next: "Moving the right pointer",
  href: "/learn/my",
};

export function Sidebar() {
  const pathname = usePathname();
  const { openPalette } = useShell();
  const mod = useModKey();
  const mode = useSidebarMode();
  const [continueHidden, setContinueHidden] = useState(false);

  return (
    <aside
      aria-label="Sidebar"
      style={mode === "hidden" ? { display: "none" } : undefined}
      className="hidden h-dvh w-[264px] shrink-0 flex-col transition-[width] duration-200 ease-out lg:flex collapsed:w-[64px]"
    >
      <div className="mt-2 flex h-14 items-center gap-1 px-3 collapsed:justify-center collapsed:px-0">
        <WorkspaceSwitcher />
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Collapse sidebar"
          title={`Shrink sidebar (${mod}B)`}
          className={cn(iconButton, "collapsed:hidden")}
        >
          <Icon icon={SidebarLeft01Icon} size={18} />
        </button>
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label="Expand sidebar"
          className="group relative hidden size-10 place-items-center rounded-lg transition-colors hover:bg-hover collapsed:grid"
        >
          <span className="transition-opacity group-hover:opacity-0 group-focus-visible:opacity-0">
            <LogoMark size={26} />
          </span>
          <span className="absolute inset-0 grid place-items-center text-fg-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
            <Icon icon={SidebarLeft01Icon} size={18} />
          </span>
          <Tip label="Expand sidebar" />
        </button>
      </div>

      <div className="mt-2 px-3 collapsed:px-2.5">
        <button
          type="button"
          onClick={openPalette}
          className="group relative flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg collapsed:justify-center collapsed:px-0"
        >
          <Icon icon={Search01Icon} size={18} className="text-fg-subtle group-hover:text-fg-muted" />
          <span className="collapsed:sr-only">Search</span>
          <Kbd className="ml-auto collapsed:hidden">{mod}K</Kbd>
          <Tip label="Search" />
        </button>
      </div>

      <nav
        aria-label="Primary"
        className="thin-scroll mt-1 min-h-0 flex-1 overflow-y-auto px-3 pb-2 collapsed:overflow-visible collapsed:px-2.5"
      >
        <ul className="flex flex-col gap-0.5">
          {NAV.map((section) => (
            <NavRow key={section.id} section={section} pathname={pathname} />
          ))}
        </ul>

        <PinnedSection pathname={pathname} />
      </nav>

      {pathname !== "/home" && !continueHidden && (
        <div className="px-3 pb-2 collapsed:px-2.5">
          <ContinueRow onDismiss={() => setContinueHidden(true)} />
        </div>
      )}
      <div className="mx-3 border-t border-line pb-3 pt-2 collapsed:mx-2.5">
        <UserMenu variant="sidebar" />
      </div>
    </aside>
  );
}

function NavRow({ section, pathname }: { section: NavSection; pathname: string }) {
  const active = isActive(pathname, section.href);
  const current = pathname === section.href;
  const hasKids = section.children.length > 0;
  // Follows the page you are on until you open or close it yourself.
  const [manual, setManual] = useState<boolean | null>(null);
  const expanded = hasKids && (manual ?? active);
  const isNew = useIsNew();

  return (
    <li className="relative">
      <Link
        href={section.landing}
        aria-current={current ? "page" : undefined}
        data-active={active}
        data-current={current}
        className={cn("group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium text-fg-muted transition-colors hover:bg-hover hover:text-fg data-[active=true]:text-fg data-[current=true]:bg-accent/[0.07] data-[current=true]:shadow-[inset_0_0_0_1px_rgb(0_163_255/0.16)] dark:data-[current=true]:bg-accent/[0.1] collapsed:justify-center collapsed:px-0 collapsed:data-[active=true]:bg-accent/[0.07] collapsed:data-[active=true]:shadow-[inset_0_0_0_1px_rgb(0_163_255/0.16)]", hasKids && "pr-9 collapsed:pr-0")}
      >
        <Icon
          icon={section.icon}
          size={18}
          draw
          className="text-fg-subtle transition-colors group-hover:text-fg-muted group-data-[active=true]:text-accent"
        />
        <span className="truncate collapsed:sr-only">{section.label}</span>
        {section.badge?.tone === "live" && (
          <>
            <span className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] font-medium text-fg-subtle collapsed:hidden">
              <span className="relative flex size-1.5">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-danger opacity-70 motion-reduce:animate-none" />
                <span className="relative inline-flex size-1.5 rounded-full bg-danger" />
              </span>
              {section.badge.text}
            </span>
            <span aria-hidden="true" className="absolute right-2.5 top-2 hidden size-1.5 rounded-full bg-danger collapsed:block" />
          </>
        )}
        {section.badge?.tone === "count" && !isNew && (
          <>
            <span className="ml-auto min-w-5 rounded-full border border-line bg-panel px-1.5 text-center text-[11px] font-medium tabular-nums text-fg-muted collapsed:hidden">
              <span className="sr-only">, </span>
              {section.badge.text}
              <span className="sr-only"> new</span>
            </span>
            <span aria-hidden="true" className="absolute right-2.5 top-2 hidden size-1.5 rounded-full bg-accent collapsed:block" />
          </>
        )}
        <Tip label={section.label} hint={`G ${section.key}`} />
      </Link>

      {hasKids && (
        <button
          type="button"
          onClick={() => setManual(!expanded)}
          aria-expanded={expanded}
          aria-label={`${expanded ? "Hide" : "Show"} ${section.label} pages`}
          className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-active hover:text-fg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 collapsed:hidden"
        >
          <Icon icon={ArrowRight01Icon} size={14} strokeWidth={2.2} className={cn("transition-transform duration-200", expanded && "rotate-90")} />
        </button>
      )}

      {hasKids && (
        <div
          aria-hidden={!expanded}
          inert={!expanded}
          className={cn("grid transition-[grid-template-rows] duration-200 ease-out collapsed:hidden", expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}
        >
          <div className="overflow-hidden">
        <ul className="mb-1.5 ml-[19px] mt-0.5 flex flex-col gap-px border-l border-line pl-[7px]">
          {section.children.map((child) => {
            const on = pathname === child.href;
            return (
              <li key={child.href} className="relative">
                {on && (
                  <span
                    aria-hidden="true"
                    className="absolute -left-[8.5px] top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-accent"
                  />
                )}
                <Link
                  href={child.href}
                  aria-current={on ? "page" : undefined}
                  className={cn(
                    "group/child flex h-8 items-center gap-2.5 rounded-md px-2 text-[13.5px] transition-colors",
                    on ? "bg-active font-medium text-fg" : "text-fg-muted hover:bg-hover hover:text-fg",
                  )}
                >
                  {child.icon && (
                    <Icon
                      icon={child.icon}
                      size={15}
                      className={cn(
                        "transition-colors",
                        on ? "text-accent" : "text-fg-subtle group-hover/child:text-fg-muted",
                      )}
                    />
                  )}
                  <span className="truncate">{child.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
          </div>
        </div>
      )}
    </li>
  );
}

function ProgressRing({ value, size = 36 }: { value: number; size?: number }) {
  const r = (size - 4) / 2;
  const c = 2 * Math.PI * r;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true" className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth="3" className="stroke-line" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        className="stroke-accent"
      />
    </svg>
  );
}

type ContinueItem = { title: string; sub: string; step: number; total: number; href: string; when?: string };

/** Where the learner left off: their real in-progress Sen lesson, or (outside the New view) the sample lesson. */
function useContinueItem(): ContinueItem | null {
  const sessions = useResumable();
  const isNew = useIsNew();
  const s = sessions[0];
  if (s) {
    return { title: s.title, sub: s.module, step: Math.min(Math.max(s.progress, 1), s.total), total: s.total, href: `/learn/session/${s.slug}`, when: ago(s.at) };
  }
  if (isNew) return null;
  return { title: CONTINUE.chapter, sub: CONTINUE.course, step: CONTINUE.checkpoints.done + 1, total: CONTINUE.checkpoints.total, href: CONTINUE.href };
}

function ContinueRow({ onDismiss }: { onDismiss: () => void }) {
  const c = useContinueItem();
  if (!c) return null;
  const pct = Math.round((c.step / c.total) * 100);
  const minutes = Math.max(1, (c.total - c.step) * 2);
  const label = `Continue ${c.title}, step ${c.step} of ${c.total}`;
  return (
    <>
      <div className="group/continue relative overflow-hidden rounded-xl border border-line bg-panel p-3 collapsed:hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-8 -top-10 size-28 rounded-full bg-[radial-gradient(closest-side,rgb(0_163_255/0.12),transparent)]" />
        <div className="relative flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-fg-subtle">
            <SenOrb size={16} />
            <span className="truncate">Pick up where you left off</span>
          </span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Hide for now"
            title="Hide for now"
            className="-mr-1 grid size-6 shrink-0 place-items-center rounded-md text-fg-subtle opacity-0 transition-[opacity,background-color] hover:bg-hover hover:text-fg focus-visible:opacity-100 group-hover/continue:opacity-100"
          >
            <Icon icon={Cancel01Icon} size={13} />
          </button>
        </div>

        <p className="relative mt-2 line-clamp-2 text-[14px] font-semibold leading-snug tracking-[-0.01em] text-fg">{c.title}</p>
        <p className="relative mt-0.5 truncate text-[12px] text-fg-subtle">
          {c.sub} · Step {c.step} of {c.total}
        </p>

        <div className="relative mt-3 flex items-center gap-2.5">
          <span className="flex h-1.5 flex-1 gap-[3px]" role="img" aria-label={`${c.step} of ${c.total} steps`}>
            {c.total <= 12 ? (
              Array.from({ length: c.total }, (_, i) => (
                <span key={i} className={cn("h-full flex-1 rounded-full", i < c.step - 1 ? "bg-accent" : i === c.step - 1 ? "bg-accent/45" : "bg-fg/10")} />
              ))
            ) : (
              <span className="h-full flex-1 overflow-hidden rounded-full bg-fg/10">
                <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
              </span>
            )}
          </span>
          <span className="shrink-0 text-[11.5px] tabular-nums text-fg-subtle">{pct}%</span>
        </div>

        <Link href={c.href} aria-label={label} className="relative mt-3 inline-flex h-9 w-full items-center justify-center gap-2 rounded-lg text-[13px] font-semibold btn-primary">
          <Icon icon={PlayIcon} size={12} strokeWidth={2.2} />
          Continue
        </Link>
        <p className="relative mt-2 text-center text-[11.5px] text-fg-subtle">
          {c.when ? `Last worked on ${c.when} · ` : ""}about {minutes} min left
        </p>
      </div>
      <Link href={c.href} aria-label={label} className="group relative mx-auto hidden size-11 place-items-center rounded-lg transition-colors hover:bg-hover collapsed:grid">
        <ProgressRing value={pct} />
        <span className="absolute inset-0 grid place-items-center text-fg">
          <Icon icon={PlayIcon} size={12} strokeWidth={2} />
        </span>
        <Tip label={`Continue: ${c.title}`} />
      </Link>
    </>
  );
}

function PinIcon({ pin }: { pin: Pin }) {
  if (pin.art) return <PinArt art={pin.art} />;
  const route = resolveRoute(pin.href);
  const icon = route.section?.children.find((c) => c.href === pin.href)?.icon ?? route.section?.icon;
  return (
    <span className="grid size-5 shrink-0 place-items-center rounded-[5px] border border-line bg-panel text-fg-muted">
      {icon && <Icon icon={icon} size={12} />}
    </span>
  );
}

function PinnedSection({ pathname }: { pathname: string }) {
  const { state: homeState } = useHomeState();
  const { pins, pin, unpin } = usePins(homeState === "new");
  const route = resolveRoute(pathname);
  const pinnable = pathname !== "/home" && route.crumbs.length > 0;
  const alreadyPinned = pins.some((p) => p.href === pathname);
  const full = pins.length >= MAX_PINS;
  const canPin = pinnable && !alreadyPinned && !full;
  const pinHint = canPin
    ? `Pin ${route.title}`
    : alreadyPinned
      ? `${route.title} is pinned`
      : full
        ? `Unpin one to add another (max ${MAX_PINS})`
        : "Open a page to pin it";

  return (
    <section aria-labelledby="pinned-heading" className="mt-6">
      <div className="mb-1 flex h-7 items-center justify-between pl-2.5 pr-1 collapsed:hidden">
        <h2 id="pinned-heading" className="text-[12.5px] font-medium text-fg-subtle">
          Pinned
        </h2>
        <button
          type="button"
          onClick={() => pin({ label: route.title, href: pathname })}
          disabled={!canPin}
          aria-label={pinHint}
          title={pinHint}
          className="grid size-6 place-items-center rounded-md text-fg-subtle transition-colors hover:bg-hover hover:text-fg disabled:cursor-default disabled:opacity-40 disabled:hover:bg-transparent"
        >
          <Icon icon={Add01Icon} size={14} />
        </button>
      </div>
      <div aria-hidden="true" className="mx-auto mb-2 hidden h-px w-6 bg-line collapsed:block" />
      {pins.length === 0 ? (
        <p className="px-2.5 text-[12.5px] leading-snug text-fg-subtle collapsed:hidden">
          Pin pages you open often. Use + on any page.
        </p>
      ) : (
        <ul className="flex flex-col gap-0.5">
          {pins.map((p) => (
            <li key={p.href} className="group/pin relative">
              <Link
                href={p.href}
                aria-current={pathname === p.href ? "page" : undefined}
                className="group relative flex h-8 items-center gap-2.5 rounded-lg pl-2.5 pr-8 text-[13.5px] text-fg-muted transition-colors hover:bg-hover hover:text-fg collapsed:justify-center collapsed:px-0"
              >
                <PinIcon pin={p} />
                <span className="truncate collapsed:sr-only">{p.label}</span>
                <Tip label={p.label} />
              </Link>
              <button
                type="button"
                onClick={() => unpin(p.href)}
                aria-label={`Unpin ${p.label}`}
                title="Unpin"
                className="absolute right-1 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded-md text-fg-subtle opacity-0 transition-opacity hover:bg-active hover:text-fg focus-visible:opacity-100 group-hover/pin:opacity-100 collapsed:hidden"
              >
                <Icon icon={Cancel01Icon} size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
