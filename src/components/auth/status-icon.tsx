import type { IconSvgElement } from "@hugeicons/react";
import { Icon } from "@/components/ui";
import { cn } from "@/lib/cn";
import { rise } from "./fields";

export function StatusIcon({ icon, tone = "accent" }: { icon: IconSvgElement; tone?: "accent" | "success" }) {
  return (
    <span
      className={cn(
        "mb-6 grid size-14 place-items-center rounded-2xl",
        rise,
        tone === "success" ? "bg-success/12 text-success" : "bg-accent-soft text-accent-fg",
      )}
    >
      <Icon icon={icon} size={26} strokeWidth={1.5} />
    </span>
  );
}
