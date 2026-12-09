import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SheetDetail } from "@/components/practice/sheet-detail";
import { SHEET_BY_SLUG, SHEETS } from "@/lib/practice/data";

export function generateStaticParams() {
  return SHEETS.map((s) => ({ sheet: s.slug }));
}

export async function generateMetadata({ params }: PageProps<"/practice/sheets/[sheet]">) {
  const { sheet } = await params;
  return { title: SHEET_BY_SLUG[sheet]?.title ?? "Sheet" };
}

async function Content({ params }: { params: PageProps<"/practice/sheets/[sheet]">["params"] }) {
  const { sheet } = await params;
  const found = SHEET_BY_SLUG[sheet];
  if (!found) notFound();
  return <SheetDetail sheet={found} />;
}

export default function Page({ params }: PageProps<"/practice/sheets/[sheet]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
