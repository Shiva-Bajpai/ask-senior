"use client";

import { Add01Icon, Building03Icon, Tick02Icon, UnfoldMoreIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { usePopover } from "@/lib/use-popover";
import { currentUser } from "@/lib/user";
import { Icon, LogoMark, Separator, menuItem, popoverPanel } from "../ui";

const WORKSPACES = [
  { id: "personal", name: "Personal", detail: "Just you", college: false },
  { id: "lakeshore", name: "Lakeshore Institute", detail: "Placement cohort '27 · 1,284 learners", college: true },
];

export function WorkspaceSwitcher() {
  const pop = usePopover();
  const [currentId, setCurrentId] = useState("personal");
  const current = WORKSPACES.find((w) => w.id === currentId) ?? WORKSPACES[0];

  return (
    <div {...pop.rootProps} className="relative min-w-0 flex-1 collapsed:hidden">
      <button
        type="button"
        aria-haspopup="menu"
        aria-label={`Workspace: ${current.name}`}
        {...pop.triggerProps}
        className="flex h-10 w-full min-w-0 items-center gap-2.5 rounded-lg px-1.5 text-left transition-colors hover:bg-hover aria-expanded:bg-hover"
      >
        {current.college ? (
          <span className="relative shrink-0">
            <span className="grid size-[26px] place-items-center rounded-[7px] border border-line bg-subtle text-fg-muted">
              <Icon icon={Building03Icon} size={15} />
            </span>
            <span className="absolute -bottom-1 -right-1 rounded-[4px] ring-2 ring-canvas">
              <LogoMark size={12} />
            </span>
          </span>
        ) : (
          <LogoMark size={26} />
        )}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[14px] font-semibold leading-tight tracking-[-0.015em] text-fg">
            Ask Senior
          </span>
          <span className="block truncate text-[12px] leading-tight text-fg-subtle">{current.name}</span>
        </span>
        <Icon icon={UnfoldMoreIcon} size={15} className="text-fg-subtle" />
      </button>

      {pop.open && (
        <div
          {...pop.panelProps}
          role="menu"
          aria-label="Switch workspace"
          className={cn(popoverPanel, "left-0 top-full mt-1.5 w-[288px] origin-top-left")}
        >
          <p className="px-2 pb-1 pt-1 text-[12px] font-medium text-fg-subtle">Workspaces</p>
          {WORKSPACES.map((w) => {
            const selected = w.id === currentId;
            return (
              <button
                key={w.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setCurrentId(w.id);
                  pop.close();
                }}
                className={cn(menuItem, "h-auto py-1.5")}
              >
                <span
                  className={cn(
                    "grid size-8 shrink-0 place-items-center rounded-lg border border-line text-[11px] font-semibold",
                    w.college ? "bg-subtle text-fg-muted" : "bg-accent-soft text-accent-fg",
                  )}
                >
                  {w.college ? <Icon icon={Building03Icon} size={16} /> : currentUser.initials}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-fg">{w.name}</span>
                  <span className="block truncate text-[12px] text-fg-subtle">{w.detail}</span>
                </span>
                {selected && <Icon icon={Tick02Icon} size={16} className="text-fg" />}
              </button>
            );
          })}
          <Separator />
          <button type="button" role="menuitem" onClick={() => pop.close()} className={menuItem}>
            <Icon icon={Add01Icon} size={16} />
            Join with your college email
          </button>
        </div>
      )}
    </div>
  );
}
