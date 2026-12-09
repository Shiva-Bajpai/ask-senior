import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export function Card({
  title,
  subtitle,
  action,
  children,
  className,
  id,
  fill,
}: {
  title: string;
  subtitle?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
  fill?: boolean;
}) {
  const headingId = id ?? `card-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <section aria-labelledby={headingId} className={cn("rounded-2xl border border-line bg-panel", fill && "flex flex-col", className)}>
      <header className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
        <div className="min-w-0">
          <h2 id={headingId} className="text-[14.5px] font-semibold tracking-[-0.01em] text-fg">
            {title}
          </h2>
          {subtitle && <p className="mt-0.5 text-[12.5px] text-fg-subtle">{subtitle}</p>}
        </div>
        {action}
      </header>
      <div className={cn("px-5 pb-5", fill && "flex flex-1 flex-col")}>{children}</div>
    </section>
  );
}

export const smallButton =
  "inline-flex h-7 shrink-0 items-center gap-1.5 rounded-lg border border-line bg-panel px-2.5 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:text-fg";
