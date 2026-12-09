import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "@/components/onboarding/onboarding";

export const metadata: Metadata = { title: "Meet Sen" };

// "Meet Sen" is the main onboarding (same as /onboarding), on a clean URL.
export default function MeetSenPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
