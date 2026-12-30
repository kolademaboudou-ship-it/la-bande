import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getEvent, getMember, formatDate } from "@/lib/queries";
import { getAllVideos, getVideo, relatedVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { viewsOf } from "@/lib/track-view";
import { parseSource, sourceLabel, externalUrl, thumbnailUrl } from "@/lib/source";
import { site } from "@/data/site";
import VideoPlayer from "@/components/video/VideoPlayer";
import ShareButton from "@/components/video/ShareButton";
import VideoCard from "@/components/videos/VideoCard";
import ViewCount from "@/components/ui/ViewCount";
import { ArrowLeftIcon, WhatsAppIcon } from "@/components/ui/Icons";

export async function generateStaticParams() {
  return (await getAllVideos()).map((v) => ({ slug: v.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const video = await getVideo(slug);
  if (!video) return {};
  const source = parseSource(video.src);
  const thumb = thumbnailUrl(source, video.thumbnail);
  return {
    title: `${video.title} — La Bande`,
    openGraph: {
      title: video.title,
      ...(thumb ? { images: [thumb] } : {}),
    },
  };
}

export default async function VideoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const video = await getVideo(slug);
  if (!video) notFound();

  const event = getEvent(video.event);
  const source = parseSource(video.src);
  const label = sourceLabel(source.type);
  const extUrl = externalUrl(video.src, source);
  const [related, views] = await Promise.all([relatedVideos(video, 4), getViewCounts()]);
  const videoViews = viewsOf(views, "videos", video.slug);
  const people = video.people.map((s) => getMember(s));

  return (
    <>
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 pb-20">
        <Link
          href="/videos"
          className="inline-flex items-center gap-2 min-h-[44px] text-muted no-underline font-semibold mb-6 hover:opacity-85"
        >
          <ArrowLeftIcon />
          Toutes les vidéos
        </Link>

        <div className="flex flex-col md:flex-row flex-wrap gap-8 md:gap-14 items-start">
          {/* Player */}
          <div className="w-full md:flex-[0_1_520px] min-w-0">
            <VideoPlayer
              slug={video.slug}
              source={source}
              eventColor={event.color}
              eventName={event.name}
              customThumbnail={video.thumbnail}
            />
          </div>

          {/* Meta */}
          <div className="flex-[1_1_480px] min-w-0 flex flex-col gap-7 md:pt-2">
            <div>
              <div className="flex flex-wrap gap-[10px] mb-5">
                <Link
                  href={`/videos?evenement=${event.slug}`}
                  className="px-[14px] py-2 rounded-full text-sm font-bold no-underline text-dark"
                  style={{ background: event.color }}
                >
                  {event.name}
                </Link>
                {video.duration && (
                  <span className="px-[14px] py-2 rounded-full text-sm font-semibold border-2 border-line">
                    {video.duration}
                  </span>
                )}
                <span className="px-[14px] py-2 rounded-full text-sm font-semibold border-2 border-line">
                  {formatDate(video.date)}
                </span>
                {videoViews !== undefined && (
                  <span className="px-[14px] py-2 rounded-full text-sm font-semibold border-2 border-line">
                    <ViewCount views={videoViews} />
                  </span>
                )}
              </div>
              <h1 className="m-0 font-heading font-black text-[clamp(28px,4.4vw,60px)] leading-none tracking-tight md:tracking-[-2px] uppercase">
                {video.title}
              </h1>
              {video.description && (
                <p className="mt-5 text-lg leading-relaxed text-muted max-w-[560px]">
                  {video.description}
                </p>
              )}
            </div>

            {/* People */}
            <div>
              <div className="text-[13px] font-bold tracking-[1px] uppercase text-faint mb-3">
                Dans la vidéo
              </div>
              <div className="flex flex-wrap gap-[10px]">
                {people.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/videos?avec=${p.slug}`}
                    className="inline-flex items-center gap-2 min-h-[44px] pl-[6px] pr-4 rounded-full bg-surface border border-line text-text no-underline font-semibold hover:opacity-85"
                  >
                    <span className="w-8 h-8 rounded-full" style={{ background: p.color }} />
                    {p.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-wrap gap-3">
              {extUrl && (
                <a
                  href={extUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-[10px] px-[26px] py-4 rounded-full border-2 border-line text-text font-semibold text-base no-underline hover:opacity-85"
                >
                  Voir sur {label}
                </a>
              )}
              <ShareButton />
            </div>

            {/* WhatsApp CTA */}
            <div className="rounded-[28px] bg-surface border-2 border-wagreen p-7 flex flex-col gap-4">
              <div className="font-heading font-black text-2xl uppercase">
                Tu étais là ce soir-là ?
              </div>
              <p className="m-0 text-muted text-base leading-relaxed">
                Viens raconter ta version dans le groupe, ou rejoins-nous pour la prochaine.
              </p>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center gap-3 px-[26px] py-4 rounded-full bg-wagreen text-dark font-extrabold no-underline hover:opacity-85"
              >
                <WhatsAppIcon />
                Rejoindre le groupe WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Related */}
      {related.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-10 pb-24 md:pb-[120px]">
          <h2 className="m-0 mb-8 font-heading font-black text-[clamp(26px,4vw,48px)] tracking-tight uppercase">
            Du même événement et d&apos;autres
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 md:gap-6">
            {related.map((v) => (
              <VideoCard key={v.slug} video={v} views={viewsOf(views, "videos", v.slug)} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
