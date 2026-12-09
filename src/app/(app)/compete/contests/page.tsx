import { Suspense } from "react";
import { ContestsView } from "@/components/compete/contests-view";

export const metadata = { title: "Contests" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <ContestsView />
    </Suspense>
  );
}
