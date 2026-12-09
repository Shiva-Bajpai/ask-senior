"use client";

import {
  ComputerIcon,
  CreditCardIcon,
  HelpCircleIcon,
  Logout03Icon,
  Moon02Icon,
  SecurityCheckIcon,
  Settings02Icon,
  Sun03Icon,
  UnfoldMoreIcon,
  UserCircleIcon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { useTheme, type ThemePref } from "@/lib/preferences";
import { usePopover } from "@/lib/use-popover";
import { currentUser } from "@/lib/user";
import { Avatar, Icon, Separator, Tip, menuItem, popoverPanel } from "../ui";

const THEMES: { value: ThemePref; label: string; icon: IconSvgElement }[] = [
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
  { value: "system", label: "System", icon: ComputerIcon },
];

export function UserMenu({ variant }: { variant: "sidebar" | "compact" }) {
  const pop = usePopover();
  const { pref, setPref } = useTheme();
  const u = currentUser;
  const closeMenu = () => pop.close(false);

  return (
    <div {...pop.rootProps} className="relative">
      {variant === "sidebar" ? (
        <button
          type="button"
          aria-haspopup="menu"
          aria-label={`Account menu for ${u.name}`}
          {...pop.triggerProps}
          className="group relative flex w-full items-center gap-2.5 rounded-lg p-1.5 text-left transition-colors hover:bg-hover aria-expanded:bg-hover collapsed:justify-center"
        >
          <Avatar initials={u.initials} src={u.avatar} size={32} />
          <span className="min-w-0 flex-1 collapsed:hidden">
            <span className="block truncate text-[13.5px] font-medium leading-tight text-fg">{u.name}</span>
            <span className="mt-0.5 flex items-center gap-1.5 text-[12px] leading-tight text-fg-subtle tabular-nums">
              <span>{u.plan} plan</span>
            </span>
          </span>
          <Icon icon={UnfoldMoreIcon} size={15} className="text-fg-subtle collapsed:hidden" />
          <Tip label={u.name} />
        </button>
      ) : (
        <button
          type="button"
          aria-haspopup="menu"
          aria-label={`Account menu for ${u.name}`}
          {...pop.triggerProps}
          className="rounded-full"
        >
          <Avatar initials={u.initials} src={u.avatar} size={30} />
        </button>
      )}

      {pop.open && (
        <div
          {...pop.panelProps}
          role="menu"
          aria-label="Account"
          className={cn(
            popoverPanel,
            "w-[280px]",
            variant === "sidebar"
              ? "bottom-full left-0 mb-2 origin-bottom-left collapsed:bottom-0 collapsed:left-full collapsed:mb-0 collapsed:ml-3"
              : "right-0 top-full mt-2 origin-top-right",
          )}
        >
          <div className="flex items-center gap-2.5 px-2 pb-2.5 pt-1.5">
            <Avatar initials={u.initials} src={u.avatar} size={36} />
            <div className="min-w-0">
              <p className="truncate text-[13.5px] font-medium text-fg">{u.name}</p>
              <p className="truncate text-[12px] text-fg-subtle">@{u.handle}</p>
            </div>
          </div>
          <div className="mx-0.5 mb-1.5 flex items-center justify-between rounded-lg border border-line bg-subtle px-2.5 py-2 text-[12.5px]">
            <span className="text-fg-muted">
              <span className="font-medium text-fg">{u.plan}</span> plan
            </span>
            <Link
              href="/me/billing"
              role="menuitem"
              onClick={closeMenu}
              className="rounded font-medium text-accent-fg hover:underline focus-visible:underline focus-visible:outline-none"
            >
              Upgrade to Pro
            </Link>
          </div>

          <Link href="/me/profile" role="menuitem" onClick={closeMenu} className={menuItem}>
            <Icon icon={UserCircleIcon} size={17} />
            Profile
          </Link>
          <Link href="/me/settings" role="menuitem" onClick={closeMenu} className={menuItem}>
            <Icon icon={Settings02Icon} size={17} />
            Settings
          </Link>
          <Link href="/me/billing" role="menuitem" onClick={closeMenu} className={menuItem}>
            <Icon icon={CreditCardIcon} size={17} />
            Billing
          </Link>

          <Separator />

          <div className="flex h-9 items-center justify-between px-2">
            <span id="theme-label" className="text-[13.5px] text-fg-muted">
              Theme
            </span>
            <div
              role="group"
              aria-labelledby="theme-label"
              className="flex items-center gap-0.5 rounded-lg border border-line bg-subtle p-0.5"
            >
              {THEMES.map((t) => {
                const on = pref === t.value;
                return (
                  <button
                    key={t.value}
                    type="button"
                    role="menuitemradio"
                    aria-checked={on}
                    aria-label={t.label}
                    title={t.label}
                    onClick={() => setPref(t.value)}
                    className={cn(
                      "grid size-6 place-items-center rounded-md transition-colors focus-visible:outline-offset-0",
                      on ? "bg-panel text-fg shadow-raised" : "text-fg-subtle hover:text-fg",
                    )}
                  >
                    <Icon icon={t.icon} size={14} />
                  </button>
                );
              })}
            </div>
          </div>

          <Separator />

          <Link href="/help" role="menuitem" onClick={closeMenu} className={menuItem}>
            <Icon icon={HelpCircleIcon} size={17} />
            Help & report an issue
          </Link>
          {u.role === "staff" && (
            <Link href="/admin" role="menuitem" onClick={closeMenu} className={menuItem}>
              <Icon icon={SecurityCheckIcon} size={17} />
              Admin panel
              <span className="ml-auto rounded border border-line px-1 text-[10.5px] font-medium uppercase tracking-wide text-fg-subtle">
                Staff
              </span>
            </Link>
          )}

          <Separator />

          {/* Session clearing goes here once the backend exists. */}
          <Link
            href="/login"
            role="menuitem"
            onClick={closeMenu}
            className="flex h-8 w-full items-center gap-2.5 rounded-md px-2 text-left text-[13.5px] text-danger transition-colors hover:bg-danger/10 focus-visible:bg-danger/10 focus-visible:outline-none"
          >
            <Icon icon={Logout03Icon} size={17} />
            Log out
          </Link>
        </div>
      )}
    </div>
  );
}
