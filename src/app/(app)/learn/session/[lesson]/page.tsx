import { notFound } from "next/navigation";
import { SessionView } from "@/components/learn2/session-view";
import { ALL_LESSONS, findLesson } from "@/lib/learn/dsa";

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ lesson: l.slug }));
}

export async function generateMetadata({ params }: PageProps<"/learn/session/[lesson]">) {
  const { lesson } = await params;
  return { title: findLesson(lesson)?.lesson.title ?? "Session" };
}

export default async function Page({ params }: PageProps<"/learn/session/[lesson]">) {
  const { lesson } = await params;
  if (!findLesson(lesson)) notFound();
  return <SessionView slug={lesson} />;
}
