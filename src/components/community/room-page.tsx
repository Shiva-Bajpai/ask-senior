"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useJoined, roomsStore, useRoom } from "@/lib/community/rooms-store";
import { EmptyState } from "../empty-art";
import { codeOf, FRIENDS } from "./data";
import { JoinPreview } from "./room-access";
import { RoomView } from "./room-view";

/**
 * Opens a room by id. Rooms the learner made live on this device, so they are looked up here and not on the server.
 * Hosts and members go straight in. Everyone else sees a preview with the right way in for how the room is shared.
 */
export function RoomPage({ id }: { id: string }) {
  const { room, ready } = useRoom(id);
  const joined = useJoined();
  const router = useRouter();
  const code = useSearchParams().get("invite");

  if (!ready) return <div className="mx-auto w-full max-w-[1120px] px-4 py-8 sm:px-6 lg:px-8" aria-busy="true" />;

  if (!room) {
    return (
      <div className="mx-auto w-full max-w-[520px] px-4 py-16 sm:px-6">
        <div>
          <EmptyState
            art="missing"
            size={176}
            title="We can't find this room"
            message="The host may have deleted it, or the link was made on another device. Ask the host for a fresh link, or join one that is live."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <Link href="/community/rooms" className="btn-primary inline-flex h-10 items-center rounded-xl px-5 text-[14px] font-semibold active:scale-[0.98]">Browse study rooms</Link>
              </div>
            }
            className="py-0"
          />
        </div>
      </div>
    );
  }

  const member = room.host === "you" || joined.includes(room.id);
  if (member) return <RoomView room={room} />;

  const hasLink = !!code && code.toUpperCase() === codeOf(room).toUpperCase();
  const open = room.visibility === "Public" || hasLink || (room.visibility === "Friends" && FRIENDS.some((f) => f.id === room.host));
  const full = room.status === "live" && room.online >= room.capacity;
  return (
    <JoinPreview
      room={room}
      open={open}
      full={full}
      onJoin={() => {
        roomsStore.setJoined([...joined, room.id]);
        router.replace(`/community/rooms/${room.id}`);
      }}
    />
  );
}
