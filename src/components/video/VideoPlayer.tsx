"use client";

import { useState } from "react";
import type { VideoSource } from "@/lib/source";
import { embedUrl, thumbnailUrl } from "@/lib/source";
import { trackView } from "@/lib/track-view";
import { PlayIcon } from "@/components/ui/Icons";

export default function VideoPlayer({
  slug,
  source,
  eventColor,
  eventName,
  customThumbnail,
}: {
  slug: string;
  source: VideoSource;
  eventColor: string;
  eventName: string;
  customThumbnail?: string;
}) {
  const [playing, setPlaying] = useState(false);
  const thumb = thumbnailUrl(source, customThumbnail);
  const isVertical = source.type === "tiktok" || source.type === "local";
  const aspect = isVertical ? "aspect-[9/16]" : "aspect-video";

  function play() {
    setPlaying(true);
    trackView("videos", slug);
  }

  if (playing) {
    if (source.type === "local") {
      return (
        <video
          controls
          playsInline
          autoPlay
          preload="none"
          poster={thumb ?? undefined}
          className={`w-full ${aspect} rounded-[32px] bg-dark object-contain`}
        >
          <source src={source.path} />
        </video>
      );
    }
    return (
      <iframe
        src={`${embedUrl(source)}?autoplay=1`}
        className={`w-full ${aspect} rounded-[32px] border-0`}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
        title="Lecteur vidéo"
      />
    );
  }

  return (
    <button
      onClick={play}
      aria-label="Lire la vidéo"
      className={`relative w-full ${aspect} rounded-[32px] overflow-hidden flex items-center justify-center cursor-pointer border-0 p-0`}
      style={{ background: eventColor }}
    >
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}
      <span className="absolute top-[18px] left-[18px] px-[14px] py-2 rounded-full bg-dark text-[#F4F0FA] text-sm font-bold">
        {source.type === "youtube" ? "YouTube" : source.type === "tiktok" ? "TikTok" : "Vidéo"}
      </span>
      <span className="absolute top-[18px] right-[18px] px-3 py-2 rounded-full bg-[rgba(14,11,20,0.8)] text-[#F4F0FA] text-[13px]">
        Lecteur intégré
      </span>
      <span className="w-24 h-24 rounded-full bg-dark flex items-center justify-center z-10" style={{ color: eventColor }}>
        <PlayIcon size={36} />
      </span>
      <span className="absolute left-5 right-5 bottom-[18px] font-heading font-black text-[26px] text-dark uppercase text-left">
        {eventName}
      </span>
    </button>
  );
}
