import Link from "next/link";
import type { Video } from "@/data/types";
import { getEvent, formatDateShort } from "@/lib/queries";
import { parseSource, sourceLabel, thumbnailUrl } from "@/lib/source";
import { PlayIcon, GalleryIcon } from "@/components/ui/Icons";
import ViewCount from "@/components/ui/ViewCount";

export default function SidebarCard({ video, views }: { video: Video; views?: number }) {
  const event = getEvent(video.event);
  const source = parseSource(video.src);
  const label = sourceLabel(source.type);
  const thumb = thumbnailUrl(source, video.thumbnail);

  return (
    <Link
      href={`/videos/${video.slug}`}
      className="flex gap-3 no-underline text-text hover:opacity-85"
    >
      <div
        className="relative flex-none w-[168px] aspect-video rounded-xl overflow-hidden flex items-center justify-center"
        style={{ background: event.color }}
      >
        {thumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
        )}
        <span className="absolute top-[6px] left-[6px] px-[7px] py-[3px] rounded-full bg-dark text-[#F4F0FA] text-[10px] font-bold">
          {label}
        </span>
        {video.duration && (
          <span className="absolute bottom-[6px] right-[6px] px-[7px] py-[3px] rounded-full bg-[rgba(14,11,20,0.78)] text-[#F4F0FA] text-[10px] font-semibold">
            {video.duration}
          </span>
        )}
        <span className="w-9 h-9 rounded-full bg-dark flex items-center justify-center" style={{ color: event.color }}>
          {source.type === "carrousel" ? <GalleryIcon size={14} /> : <PlayIcon size={14} />}
        </span>
      </div>
      <div className="flex-1 min-w-0 flex flex-col gap-1 py-[2px]">
        <div className="font-bold text-sm leading-snug line-clamp-2">{video.title}</div>
        <div className="text-[11px] font-semibold text-muted">{event.name}</div>
        <div className="text-[11px] text-faint">{formatDateShort(video.date)}</div>
        {views !== undefined && (
          <div className="text-[11px] text-faint font-semibold">
            <ViewCount views={views} />
          </div>
        )}
      </div>
    </Link>
  );
}
