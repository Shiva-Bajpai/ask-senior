"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useIsNew } from "@/lib/home-state";
import { Card } from "../card";
import { EmptyState, type ArtKind } from "../empty-art";

/** Shows `children` for everyone except a brand-new learner, who sees `empty` instead. */
export function IfNew({ empty, children }: { empty: ReactNode; children: ReactNode }) {
  return useIsNew() ? empty : children;
}

/** The honest version of a card with nothing to show yet: say why, and what fills it. */
export function EmptyCard({ title, subtitle, message, cta, art }: { art: ArtKind; title: string; subtitle?: ReactNode; message: string; cta?: { label: string; href: string } }) {
  return (
    <Card title={title} subtitle={subtitle}>
      <EmptyState
        art={art}
        message={message}
        action={
          cta && (
            <Link href={cta.href} className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-[12.5px] font-medium text-fg-muted transition-colors hover:border-line-strong hover:bg-hover hover:text-fg">
              {cta.label}
            </Link>
          )
        }
      />
    </Card>
  );
}
