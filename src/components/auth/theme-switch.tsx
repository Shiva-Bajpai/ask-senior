"use client";

import { ComputerIcon, Moon02Icon, Sun03Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { useTheme, type ThemePref } from "@/lib/preferences";

const THEMES: { value: ThemePref; label: string; icon: IconSvgElement }[] = [
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
  { value: "system", label: "System", icon: ComputerIcon },
];

export function ThemeSwitch() {
  const { pref, setPref } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="flex items-center gap-0.5 rounded-full border border-line bg-subtle p-0.5">
      {THEMES.map((t) => {
        const on = pref === t.value;
        return (
          <button
            key={t.value}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={t.label}
            title={t.label}
            onClick={() => setPref(t.value)}
            className={cn(
              "grid size-7 place-items-center rounded-full transition-colors",
              on ? "bg-panel text-fg shadow-raised" : "text-fg-subtle hover:text-fg",
            )}
          >
            <Icon icon={t.icon} size={15} />
          </button>
        );
      })}
    </div>
  );
}
