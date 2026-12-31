import Link from "next/link";
import { latestVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { viewsOf } from "@/lib/track-view";
import VideoCard from "@/components/videos/VideoCard";
import { ArrowRightIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";

export default async function LatestVideos() {
  const [latest, views] = await Promise.all([latestVideos(4), getViewCounts()]);

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-12 md:pt-[100px] pb-4 md:pb-10">
      <div className="flex justify-between items-center md:items-end gap-6 mb-5 md:mb-10">
        <h2 className="font-heading font-black text-[26px] md:text-[clamp(40px,6vw,72px)] tracking-tight md:tracking-[-2px] uppercase m-0 whitespace-nowrap leading-[0.85]">
          Les dernières
        </h2>
        <Link
          href="/videos"
          className="hidden md:inline-flex items-center gap-[10px] px-[26px] py-4 rounded-full border-2 border-line text-text font-semibold text-[17px] no-underline hover:opacity-85"
        >
          Voir toutes les vidéos
          <ArrowRightIcon />
        </Link>
        <Link
          href="/videos"
          className="md:hidden text-hl font-bold text-[15px] no-underline whitespace-nowrap min-h-[44px] flex items-center"
        >
          Tout voir
        </Link>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 md:gap-6">
        {latest.map((v, i) => (
          <FadeIn key={v.slug} delay={i * 100}>
            <VideoCard video={v} views={viewsOf(views, "videos", v.slug)} />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}
