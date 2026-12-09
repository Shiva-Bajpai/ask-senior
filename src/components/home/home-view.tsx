"use client";

import Link from "next/link";
import { useHomeState } from "@/lib/home-state";
import { WeekKpis } from "./kpis";
import { ContestsRail, WhatsNewRail } from "./sections";
import { AwayHome, DoneHome, NewHome } from "./states";
import { SenToday } from "../learn2/bootcamp-sen";
import { HubHero, OnboardCard } from "../learn2/hub";
import { ActiveToday } from "./today";

export function HomeView() {
  const { state, setState } = useHomeState();

  return (
    <div className="mx-auto flex w-full max-w-[1160px] flex-col gap-8 px-4 py-7 sm:px-6 lg:px-10 lg:py-10">
      {state !== "active" && state !== "new" && (
        <p className="-mb-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-fg-subtle">
          <span>
            Previewing Home as a <b className="font-medium text-fg">{state === "done" ? "done-for-today" : state}</b> learner.
          </span>
          <button type="button" onClick={() => setState("active")} className="font-medium text-accent-fg hover:underline">Back to Active</button>
          <Link href="/me/settings#platform" className="font-medium text-accent-fg hover:underline">Change in Settings</Link>
        </p>
      )}

      {state === "active" && <HubHero />}

      {(state === "active" || state === "done") && <WeekKpis />}

      {state === "active" && (
        <ActiveToday
          bare
          main={<SenToday />}
          rail={
            <>
              <OnboardCard />
              <ContestsRail />
            </>
          }
        />
      )}
      {state === "new" && (
        <NewHome
          rail={
            <>
              <ContestsRail connected={false} />
              <WhatsNewRail />
            </>
          }
        />
      )}
      {state === "away" && (
        <AwayHome
          rail={
            <>
              <ContestsRail />
              <WhatsNewRail />
            </>
          }
        />
      )}
      {state === "done" && (
        <DoneHome
          rail={
            <>
              <ContestsRail />
              <WhatsNewRail />
            </>
          }
        />
      )}

    </div>
  );
}
