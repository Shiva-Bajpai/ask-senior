import { Suspense } from "react";
import { ArenaView } from "@/components/compete/arena-view";

export const metadata = { title: "ICPC Arena" };

export default function Page() {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1240px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <ArenaView />
    </Suspense>
  );
}
