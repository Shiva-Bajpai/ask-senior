"use client";

import { Search01Icon, SidebarLeft01Icon } from "@hugeicons/core-free-icons";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";
import { resolveRoute } from "@/lib/nav";
import { setSidebar, useModKey, useSidebarMode } from "@/lib/preferences";
import { ASSISTANT_NAME, Icon, Kbd, LogoMark, SenMark, iconButton } from "../ui";
import { Notifications } from "./notifications";
import { StreakChip } from "./streak-chip";
import { useShell } from "./shell-context";
import { UserMenu } from "./user-menu";

export function Topbar() {
  const { crumbs } = resolveRoute(usePathname());
  const { openPalette, seniorOpen, toggleSenior } = useShell();
  const mod = useModKey();
  const sidebar = useSidebarMode();

  return (
    <header className="flex h-14 shrink-0 items-center gap-3 border-b border-line px-3 sm:px-4 lg:px-5">
      <Link href="/home" aria-label="Ask Senior home" className="rounded-lg lg:hidden">
        <LogoMark size={26} />
      </Link>

      {sidebar === "hidden" && (
        <button type="button" onClick={() => setSidebar("full")} aria-label="Show sidebar" title={`Show sidebar (${mod}B)`} className={cn(iconButton, "max-lg:hidden")}>
          <Icon icon={SidebarLeft01Icon} size={18} />
        </button>
      )}

      <nav aria-label="Breadcrumb" className="min-w-0">
        <ol className="flex items-center gap-2 text-[14px]">
          {crumbs.map((c, i) => {
            const last = i === crumbs.length - 1;
            return (
              <li key={`${i}-${c.label}`} className={cn("flex min-w-0 items-center gap-2", !last && "max-sm:hidden")}>
                {i > 0 && (
                  <span aria-hidden="true" className="text-fg-subtle max-sm:hidden">
                    /
                  </span>
                )}
                {last ? (
                  <span aria-current="page" className="truncate font-medium text-fg">
                    {c.label}
                  </span>
                ) : (
                  <Link href={c.href} className="truncate rounded text-fg-muted transition-colors hover:text-fg">
                    {c.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      <div className="ml-auto flex items-center gap-1.5">
        <button type="button" onClick={openPalette} aria-label="Search" className={cn(iconButton, "lg:hidden")}>
          <Icon icon={Search01Icon} size={19} />
        </button>
        <StreakChip />
        <Notifications />
        <button
          type="button"
          onClick={toggleSenior}
          aria-expanded={seniorOpen}
          aria-label={`Ask ${ASSISTANT_NAME}, Your AI Senior`}
          title={`Ask ${ASSISTANT_NAME} (${mod}J)`}
          className="group ml-1 h-8 rounded-[10px] border border-line bg-panel shadow-raised transition-colors hover:border-line-strong hover:bg-subtle aria-expanded:border-line-strong aria-expanded:bg-subtle max-sm:w-8"
        >
          <span className="flex h-full items-center gap-2 pl-1.5 pr-1.5 text-[13.5px] font-medium text-fg max-sm:justify-center max-sm:px-0">
            <SenMark size={18} />
            <span className="max-sm:hidden">Ask {ASSISTANT_NAME}</span>
            <Kbd className="max-sm:hidden">{mod}J</Kbd>
          </span>
        </button>
        <div className="ml-1 lg:hidden">
          <UserMenu variant="compact" />
        </div>
      </div>
    </header>
  );
}
