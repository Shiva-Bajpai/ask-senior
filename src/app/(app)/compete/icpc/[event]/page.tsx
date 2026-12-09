import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArenaEventView } from "@/components/compete/arena-event";
import { ARENA_BY_ID, ARENA_EVENTS } from "@/lib/compete/arena-data";

export function generateStaticParams() {
  return ARENA_EVENTS.map((e) => ({ event: e.id }));
}

export async function generateMetadata({ params }: PageProps<"/compete/icpc/[event]">) {
  const { event } = await params;
  return { title: ARENA_BY_ID[event]?.title ?? "ICPC Arena event" };
}

async function Content({ params }: { params: PageProps<"/compete/icpc/[event]">["params"] }) {
  const { event } = await params;
  if (!ARENA_BY_ID[event]) notFound();
  return <ArenaEventView id={event} />;
}

export default function Page({ params }: PageProps<"/compete/icpc/[event]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
