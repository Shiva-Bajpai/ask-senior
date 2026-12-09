"use client";

import {
  AiChat02Icon,
  ChampionIcon,
  FireIcon,
  Notification03Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useIsNew } from "@/lib/home-state";
import { usePopover } from "@/lib/use-popover";
import { Icon, popoverPanel } from "../ui";

const SEED = [
  { id: "1", icon: ChampionIcon, title: "Weekly Contest 42 starts in 2 hours", meta: "Rated · Div 2", time: "2h", href: "/compete/contests", unread: true },
  { id: "2", icon: AiChat02Icon, title: "Senior reviewed your solution to Container With Most Water", meta: "Practice", time: "5h", href: "/practice/problems", unread: true },
  { id: "3", icon: UserGroupIcon, title: "Aarav and 2 others joined Night Owls", meta: "Study room", time: "1d", href: "/community/rooms", unread: false },
  { id: "4", icon: FireIcon, title: "Streak freeze used. Your 12-day streak is safe", meta: "Streak", time: "1d", href: "/home", unread: false },
];

const WELCOME = [
  { id: "w1", icon: AiChat02Icon, title: "Welcome to Ask Senior. Sen has your first lesson ready", meta: "Getting started", time: "now", href: "/learn/bootcamps", unread: true },
];

export function Notifications() {
  const pop = usePopover();
  const isNew = useIsNew();
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const items = (isNew ? WELCOME : SEED).map((n) => ({ ...n, unread: n.unread && !seen[n.id] }));
  const setItems = (fn: (all: typeof items) => typeof items) => setSeen(Object.fromEntries(fn(items).map((n) => [n.id, !n.unread])));
  const unread = items.filter((n) => n.unread).length;

  return (
    <div {...pop.rootProps} className="relative">
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={unread ? `Notifications, ${unread} unread` : "Notifications"}
        {...pop.triggerProps}
        className="relative grid size-8 place-items-center rounded-[10px] border border-line bg-panel text-fg-muted shadow-raised transition-colors hover:border-line-strong hover:bg-subtle hover:text-fg aria-expanded:border-line-strong aria-expanded:bg-subtle aria-expanded:text-fg"
      >
        <Icon icon={Notification03Icon} size={17} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-accent ring-2 ring-panel" />
        )}
      </button>

      {pop.open && (
        <div
          {...pop.panelProps}
          role="dialog"
          aria-label="Notifications"
          className={cn(popoverPanel, "right-0 top-full mt-2 w-[380px] max-w-[calc(100vw-24px)] origin-top-right p-0")}
        >
          <div className="flex h-11 items-center justify-between border-b border-line px-4">
            <p className="text-[13.5px] font-semibold text-fg">Notifications</p>
            <button
              type="button"
              disabled={!unread}
              onClick={() => setItems((all) => all.map((n) => ({ ...n, unread: false })))}
              className="rounded text-[12.5px] font-medium text-accent-fg hover:underline disabled:pointer-events-none disabled:text-fg-subtle"
            >
              Mark all as read
            </button>
          </div>
          <ul className="max-h-[400px] overflow-y-auto p-1.5">
            {items.map((n) => (
              <li key={n.id}>
                <Link
                  href={n.href}
                  onClick={() => pop.close(false)}
                  className="flex gap-3 rounded-lg px-2.5 py-2.5 transition-colors hover:bg-hover"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg border border-line bg-subtle text-fg-muted">
                    <Icon icon={n.icon} size={16} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[13.5px] leading-snug", n.unread ? "font-medium text-fg" : "text-fg-muted")}>
                      {n.title}
                    </span>
                    <span className="mt-0.5 block text-[12px] text-fg-subtle">
                      {n.meta} · {n.time}
                    </span>
                  </span>
                  {n.unread && <span aria-label="Unread" className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" />}
                </Link>
              </li>
            ))}
          </ul>
          <div className="border-t border-line px-4 py-2.5">
            <Link
              href="/me/settings"
              onClick={() => pop.close(false)}
              className="text-[12.5px] font-medium text-fg-muted hover:text-fg"
            >
              Notification settings
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
