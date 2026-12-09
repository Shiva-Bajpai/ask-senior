import { Suspense } from "react";
import { ROOMS } from "@/components/community/data";
import { RoomPage } from "@/components/community/room-page";

export function generateStaticParams() {
  return ROOMS.map((r) => ({ room: r.id }));
}

export async function generateMetadata({ params }: PageProps<"/community/rooms/[room]">) {
  const { room } = await params;
  return { title: ROOMS.find((r) => r.id === room)?.name ?? "Study room" };
}

async function Content({ params }: { params: PageProps<"/community/rooms/[room]">["params"] }) {
  const { room } = await params;
  // Rooms made by the learner are not known to the server, so the client page resolves every id.
  return <RoomPage id={room} />;
}

export default function Page({ params }: PageProps<"/community/rooms/[room]">) {
  return (
    <Suspense fallback={<div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />}>
      <Content params={params} />
    </Suspense>
  );
}
