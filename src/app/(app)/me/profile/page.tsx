import { ActivityHeatmap } from "@/components/profile/activity-heatmap";
import { ProfileHeader } from "@/components/profile/profile-header";
import { RatingChart } from "@/components/profile/rating-chart";
import { BadgesCard } from "@/components/profile/badges";
import { StatsStrip } from "@/components/profile/stats-strip";
import { StudyPatternsCard } from "@/components/profile/study-patterns";
import { TopicStrengthCard } from "@/components/profile/topic-strength";
import {
  CertificatesCard,
  CompletenessCard,
  PlatformsCard,
} from "@/components/profile/sections";

export const metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-5 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
      <ProfileHeader />
      <StatsStrip />
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-5">
          <ActivityHeatmap />
          <RatingChart />
          <div className="grid gap-5 xl:grid-cols-2">
            <TopicStrengthCard />
            <StudyPatternsCard />
          </div>
        </div>
        <div className="flex min-w-0 flex-col gap-5">
          <CompletenessCard />
          <PlatformsCard />
          <BadgesCard />
          <CertificatesCard />
        </div>
      </div>
    </div>
  );
}
