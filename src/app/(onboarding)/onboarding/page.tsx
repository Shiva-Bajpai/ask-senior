import type { Metadata } from "next";
import { Suspense } from "react";
import { Onboarding } from "@/components/onboarding/onboarding";

export const metadata: Metadata = { title: "Welcome" };

// The main onboarding. Same flow as /meet-sen.
export default function OnboardingPage() {
  return (
    <Suspense>
      <Onboarding />
    </Suspense>
  );
}
