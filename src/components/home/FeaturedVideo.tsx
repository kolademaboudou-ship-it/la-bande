import Link from "next/link";
import { getEvent } from "@/lib/queries";
import { featuredVideo } from "@/lib/videos";
import { PlayIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";

export default async function FeaturedVideo() {
  const video = await featuredVideo();
  if (!video) return null;
  const event = getEvent(video.event);

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-10 md:pt-[100px] pb-4 md:pb-10">
      <FadeIn>
      <div className="rounded-[28px] md:rounded-[36px] bg-hotpink text-dark p-7 pb-8 md:p-[clamp(28px,5vw,64px)] flex flex-col md:flex-row flex-wrap gap-6 md:gap-12 items-center">
        <div className="flex-[1_1_380px] min-w-0 flex flex-col">
          <p className="m-0 mb-3 md:mb-4 font-bold tracking-[2px] uppercase text-xs md:text-sm">
            La vidéo culte · {event.name}
          </p>
          <h2 className="m-0 font-heading font-black text-[28px] md:text-[clamp(36px,5vw,64px)] leading-[1.05] md:leading-[0.98] tracking-tight md:tracking-[-2px] uppercase">
            {video.title}
          </h2>
          {video.description && (
            <p className="mt-4 md:mt-6 mb-0 md:mb-8 text-[15px] md:text-lg leading-relaxed max-w-[460px]">
              {video.description}
            </p>
          )}
          <div className="flex-1" />
          <Link
            href={`/videos/${video.slug}`}
            className="inline-flex items-center justify-center gap-[10px] h-[52px] md:h-auto md:px-7 md:py-[18px] px-6 rounded-full bg-dark text-[#F4F0FA] font-bold no-underline mt-6 md:mt-0 hover:opacity-85 self-start"
          >
            <PlayIcon size={14} />
            Regarder la vidéo
          </Link>
        </div>
        <Link
          href={`/videos/${video.slug}`}
          aria-label="Regarder la vidéo culte"
          className="hidden md:flex flex-[0_1_300px] aspect-[9/16] max-h-[520px] rounded-[28px] bg-dark items-center justify-center hover:opacity-90"
        >
          <span className="w-[84px] h-[84px] rounded-full bg-lime text-dark flex items-center justify-center">
            <PlayIcon size={32} />
          </span>
        </Link>
      </div>
      </FadeIn>
    </section>
  );
}
