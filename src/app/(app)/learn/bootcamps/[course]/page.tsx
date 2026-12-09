import { notFound } from "next/navigation";
import { CourseOverview } from "@/components/learn/course-overview";
import { COURSE } from "@/lib/learn/dsa";

export const metadata = { title: "Data Structures & Algorithms" };

export function generateStaticParams() {
  return [{ course: COURSE.slug }];
}

export default async function Page({ params }: PageProps<"/learn/bootcamps/[course]">) {
  const { course } = await params;
  if (course !== COURSE.slug) notFound();
  return <CourseOverview />;
}
