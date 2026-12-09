import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ContestDetail } from "@/components/compete/contest-detail";
import { CONTEST_BY_ID, CONTESTS } from "@/lib/compete/contests-data";

export function generateStaticParams() {
  return CONTESTS.map((c) => ({ contest: c.id }));
}

export async function generateMetadata({ params }: PageProps<"/compete/contests/[contest]">) {
  const { contest } = await params;
  return { title: CONTEST_BY_ID[contest]?.name ?? "Contest" };
}

async function Content({ params }: { params: PageProps<"/compete/contests/[contest]">["params"] }) {
  const { contest } = await params;
  if (!CONTEST_BY_ID[contest]) notFound();
  return <ContestDetail id={contest} />;
}

export default function Page({ params }: PageProps<"/compete/contests/[contest]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
