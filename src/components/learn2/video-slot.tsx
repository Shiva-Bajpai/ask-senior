"use client";

import { Cancel01Icon, PlayIcon, YoutubeIcon } from "@hugeicons/core-free-icons";
import { useState } from "react";
import { setLessonVideo, useLessonVideo, youtubeId } from "@/lib/learn2/lesson-video";
import { Icon } from "../ui";

/** The place a lesson's video lives. Empty until someone pastes a YouTube link; then it plays right here. */
export function VideoSlot({ slug, title }: { slug: string; title: string }) {
  const id = useLessonVideo(slug);
  const [playing, setPlaying] = useState(false);
  const [link, setLink] = useState("");
  const [err, setErr] = useState<string | null>(null);

  const add = () => {
    const found = youtubeId(link);
    if (!found) return setErr("That doesn't look like a YouTube link. Try the one from the Share button.");
    setErr(null);
    setLink("");
    setPlaying(false);
    setLessonVideo(slug, found);
  };

  if (id) {
    return (
      <figure className="overflow-hidden rounded-2xl border border-line bg-panel shadow-raised">
        <div className="relative aspect-video bg-fg/90">
          {playing ? (
            <iframe className="absolute inset-0 size-full" src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={`Video for ${title}`} allow="accelerometer; autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />
          ) : (
            <button type="button" onClick={() => setPlaying(true)} aria-label="Play the video" className="group absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="size-full object-cover opacity-90 transition-opacity group-hover:opacity-100" />
              <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              <span className="absolute left-1/2 top-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-[#0f172a] shadow-pop transition-transform group-hover:scale-105">
                <Icon icon={PlayIcon} size={22} className="translate-x-0.5" />
              </span>
            </button>
          )}
        </div>
        <figcaption className="flex items-center justify-between gap-3 px-4 py-3">
          <span className="flex min-w-0 items-center gap-1.5 text-[13px] text-fg-muted">
            <Icon icon={YoutubeIcon} size={15} className="shrink-0" /> <span className="truncate">Video for {title}</span>
          </span>
          <button type="button" onClick={() => (setLessonVideo(slug, null), setPlaying(false))} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-[12.5px] font-medium text-fg-subtle hover:bg-hover hover:text-fg">
            <Icon icon={Cancel01Icon} size={13} /> Remove
          </button>
        </figcaption>
      </figure>
    );
  }

  return (
    <section aria-label="Lesson video" className="overflow-hidden rounded-2xl border border-line bg-panel">
      <div className="relative grid aspect-video place-items-center bg-subtle">
        <div aria-hidden className="absolute inset-3 rounded-xl border border-dashed border-line-strong" />
        <div className="relative flex flex-col items-center gap-2 px-6 text-center">
          <span className="grid size-12 place-items-center rounded-full bg-panel text-fg-subtle ring-1 ring-line">
            <Icon icon={PlayIcon} size={20} className="translate-x-px" />
          </span>
          <p className="text-[14px] font-medium text-fg">The video for this lesson goes here</p>
          <p className="text-[12.5px] text-fg-subtle">Paste a YouTube link below and it plays right in the lesson.</p>
        </div>
      </div>
      <form
        className="flex flex-col gap-2 border-t border-line p-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          add();
        }}
      >
        <input
          value={link}
          onChange={(e) => (setLink(e.target.value), setErr(null))}
          placeholder="https://youtu.be/…"
          inputMode="url"
          aria-label="YouTube link"
          aria-invalid={!!err}
          className="h-10 min-w-0 flex-1 rounded-xl border border-line bg-panel px-3.5 text-[14px] text-fg outline-none placeholder:text-fg-subtle focus:border-accent"
        />
        <button type="submit" disabled={!link.trim()} className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl px-5 text-[13.5px] font-semibold transition-[filter,transform] active:scale-[0.98] disabled:bg-hover disabled:text-fg-subtle disabled:hover:brightness-100 btn-primary">
          Add video
        </button>
      </form>
      {err && <p className="px-4 pb-3 text-[12.5px] text-danger">{err}</p>}
    </section>
  );
}
