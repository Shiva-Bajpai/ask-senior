import { redirect } from "next/navigation";
import { ALL_LESSONS, COURSE } from "@/lib/learn/dsa";

export function generateStaticParams() {
  return ALL_LESSONS.map((l) => ({ course: COURSE.slug, lesson: l.slug }));
}

// Lessons are Sen-led sessions now. This keeps old bootcamp lesson links working.
export default async function Page({ params }: PageProps<"/learn/bootcamps/[course]/[lesson]">) {
  const { lesson } = await params;
  redirect(`/learn/session/${lesson}`);
}
