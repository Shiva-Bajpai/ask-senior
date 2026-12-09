import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ProblemWorkspace } from "@/components/practice/problem-workspace";
import { PROBLEM_BY_ID, PROBLEMS } from "@/lib/practice/data";
import { DETAILS } from "@/lib/practice/problem-detail";

export function generateStaticParams() {
  return PROBLEMS.map((p) => ({ problem: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/practice/problems/[problem]">) {
  const { problem } = await params;
  return { title: PROBLEM_BY_ID[problem]?.title ?? "Problem" };
}

async function Content({ params }: { params: PageProps<"/practice/problems/[problem]">["params"] }) {
  const { problem } = await params;
  const found = PROBLEM_BY_ID[problem];
  if (!found || !DETAILS[problem]) notFound();
  return <ProblemWorkspace problem={found} />;
}

export default function Page({ params }: PageProps<"/practice/problems/[problem]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1480px] px-4 py-6" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
