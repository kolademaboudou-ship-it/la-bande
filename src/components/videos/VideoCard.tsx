"use client";

import Link from "next/link";
import { useState } from "react";
import type { Video } from "@/data/types";
import { getEvent, formatDateShort, peopleLabel } from "@/lib/queries";
import { parseSource, sourceLabel, thumbnailUrl } from "@/lib/source";
import { PlayIcon, GalleryIcon } from "@/components/ui/Icons";
import ViewCount from "@/components/ui/ViewCount";

export default function VideoCard({ video, views }: { video: Video; views?: number }) {
  const [thumbError, setThumbError] = useState(false);
  const event = getEvent(video.event);
  const source = parseSource(video.src);
  const label = sourceLabel(source.type);
  const thumb = thumbError ? null : thumbnailUrl(source, video.thumbnail);
  const kindLabel = event.kind === "evenement" ? "Événement" : "Entre nous";

  return (
    <Link
      href={`/videos/${video.slug}`}
      className="card-hover flex flex-col gap-[10px] md:gap-[14px] no-underline text-text"
    >
      <div
        className="relative aspect-[9/14] md:aspect-[4/5] rounded-[18px] md:rounded-[22px] overflow-hidden flex items-center justify-center"
        style={{ background: event.color }}
      >
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" onError={() => setThumbError(true)} />
        )}
        <span className="absolute top-[10px] md:top-[14px] left-[10px] md:left-[14px] px-[9px] md:px-3 py-1 md:py-[6px] rounded-full bg-dark text-[#F4F0FA] text-[11px] md:text-[13px] font-bold">
          {label}
        </span>
        {video.duration && (
          <span className="absolute top-[10px] md:top-[14px] right-[10px] md:right-[14px] px-2 md:px-[10px] py-1 md:py-[6px] rounded-full bg-[rgba(14,11,20,0.78)] text-[#F4F0FA] text-[11px] md:text-[13px] font-semibold">
            {video.duration}
          </span>
        )}
        <span
          className="w-[52px] h-[52px] md:w-[72px] md:h-[72px] rounded-full bg-dark flex items-center justify-center"
          style={{ color: event.color }}
        >
          {source.type === "carrousel" ? (
            <>
              <GalleryIcon size={22} />
              <span className="hidden md:inline absolute">
                <GalleryIcon size={28} />
              </span>
            </>
          ) : (
            <>
              <PlayIcon size={22} />
              <span className="hidden md:inline absolute">
                <PlayIcon size={28} />
              </span>
            </>
          )}
        </span>
        <span className="absolute left-[10px] md:left-4 right-[10px] md:right-4 bottom-[10px] md:bottom-[14px] font-heading font-black text-[13px] md:text-[22px] leading-tight text-dark uppercase">
          {event.name}
        </span>
      </div>
      <div className="md:px-1">
        <div className="text-[11px] md:text-[13px] font-bold tracking-[1px] uppercase text-pink">
          <span className="hidden md:inline">{kindLabel} · </span>
          {formatDateShort(video.date)}
        </div>
        <div className="mt-1 font-bold text-[15px] md:text-lg leading-snug">
          {video.title}
        </div>
        <div className="hidden md:block mt-[6px] text-faint text-sm">
          Avec {peopleLabel(video.people)}
        </div>
        {views !== undefined && (
          <div className="mt-[6px] text-faint text-[13px] md:text-sm font-semibold">
            <ViewCount views={views} />
          </div>
        )}
      </div>
    </Link>
  );
}
