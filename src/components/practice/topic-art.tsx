import { ChapterArt, RoomArt, type ChapterArtKind, type RoomArtKind } from "../community/art";

const CHAPTER: Record<string, ChapterArtKind> = {
  "Arrays & Hashing": "arrays",
  "Two Pointers": "pointers",
  "Binary Search": "bsearch",
  "Linked List": "linked",
  Stack: "stack",
  Trees: "tree",
  Heap: "heap",
};
const ROOM: Record<string, RoomArtKind> = { Graphs: "graph", "Dynamic Programming": "grid" };

export function TopicArt({ topic, size = 22 }: { topic: string; size?: number }) {
  if (CHAPTER[topic]) return <ChapterArt art={CHAPTER[topic]} size={size} />;
  if (ROOM[topic]) return <RoomArt art={ROOM[topic]} size={size} />;
  return null;
}
