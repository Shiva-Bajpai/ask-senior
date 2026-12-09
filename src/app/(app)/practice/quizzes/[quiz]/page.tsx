import { notFound } from "next/navigation";
import { Suspense } from "react";
import { QuizRunner } from "@/components/practice/quiz-runner";
import { QUIZ_BY_ID, QUIZZES } from "@/lib/practice/quizzes-data";

export function generateStaticParams() {
  return QUIZZES.filter((q) => !q.locked).map((q) => ({ quiz: q.id }));
}

export async function generateMetadata({ params }: PageProps<"/practice/quizzes/[quiz]">) {
  const { quiz } = await params;
  return { title: QUIZ_BY_ID[quiz]?.title ?? "Quiz" };
}

async function Content({ params }: { params: PageProps<"/practice/quizzes/[quiz]">["params"] }) {
  const { quiz } = await params;
  const found = QUIZ_BY_ID[quiz];
  if (!found || found.locked || found.questions.length === 0) notFound();
  return <QuizRunner quiz={found} />;
}

export default function Page({ params }: PageProps<"/practice/quizzes/[quiz]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[760px] px-4 py-8" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
