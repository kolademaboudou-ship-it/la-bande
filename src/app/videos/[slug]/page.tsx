import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { getEvent, getMember, formatDate } from "@/lib/queries";
import { getAllVideos, getVideo, relatedVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { viewsOf } from "@/lib/track-view";
import { parseSource, sourceLabel, externalUrl, thumbnailUrl } from "@/lib/source";
import { site } from "@/data/site";
import VideoPlayerWrapper from "@/components/video/VideoPlayerWrapper";
import CarouselPlayer from "@/components/video/CarouselPlayer";
import ShareButton from "@/components/video/ShareButton";
import SidebarCard from "@/components/video/SidebarCard";
import VideoCard from "@/components/videos/VideoCard";
import ViewCount from "@/components/ui/ViewCount";
import CommentSection from "@/components/video/CommentSection";
import CommentCount from "@/components/video/CommentCount";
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
  const [related, views] = await Promise.all([relatedVideos(video, 6), getViewCounts()]);
  const videoViews = viewsOf(views, "videos", video.slug);
  const people = video.people.map((s) => getMember(s));

  return (
    <section className="max-w-[1400px] mx-auto px-5 md:px-8 pt-6 pb-24">
      <Link
        href="/videos"
        className="inline-flex items-center gap-2 min-h-[44px] text-muted no-underline font-semibold mb-6 hover:opacity-85"
      >
        <ArrowLeftIcon />
        Toutes les vidéos
      </Link>

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-6 items-start">
        {/* Colonne gauche : player + infos */}
        <div className="flex-1 min-w-0 flex flex-col gap-5">
          <div className="w-full max-h-[70vh] rounded-[32px] overflow-hidden bg-dark flex items-center justify-center">
            {source.type === "carrousel" && video.images ? (
              <CarouselPlayer
                images={video.images}
                sound={video.sound}
                imageDuration={video.imageDuration}
                eventColor={event.color}
              />
            ) : (
              <VideoPlayerWrapper
                slug={video.slug}
                title={video.title}
                source={source}
                eventColor={event.color}
                eventName={event.name}
                customThumbnail={video.thumbnail}
                nextVideos={related.slice(0, 3).map((v) => ({
                  slug: v.slug,
                  title: v.title,
                  src: v.src,
                  event: v.event,
                  thumbnail: v.thumbnail,
                }))}
              />
            )}
          </div>

          {/* Infos sous le player */}
          <div className="flex flex-wrap items-center gap-[10px]">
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
            <CommentCount slug={video.slug} />
            <ShareButton />
          </div>

          <h1 className="m-0 font-heading font-black text-[clamp(22px,3vw,40px)] leading-none tracking-tight uppercase">
            {video.title}
          </h1>
          {video.description && (
            <p className="m-0 text-base leading-relaxed text-muted">{video.description}</p>
          )}

          {/* People + actions */}
          <div className="flex flex-col gap-5 p-5 rounded-[22px] bg-surface border border-line/50">
            {people.length > 0 && (
              <div>
                <div className="text-[13px] font-bold tracking-[1px] uppercase text-faint mb-3">Dans la vidéo</div>
                <div className="flex flex-wrap gap-[10px]">
                  {people.map((p) => (
                    <Link
                      key={p.slug}
                      href={`/videos?avec=${p.slug}`}
                      className="inline-flex items-center gap-2 min-h-[44px] pl-[6px] pr-4 rounded-full bg-bg border border-line text-text no-underline font-semibold hover:opacity-85"
                    >
                      <span className="w-8 h-8 rounded-full" style={{ background: p.color }} />
                      {p.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {extUrl && (
              <a
                href={extUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-[10px] px-5 py-3 rounded-full border-2 border-line text-text font-semibold text-sm no-underline hover:opacity-85"
              >
                Voir sur {label}
              </a>
            )}
          </div>

          <div id="commentaires">
            <CommentSection slug={video.slug} />
          </div>
        </div>

        {/* Colonne droite : suggestions style YouTube */}
        {related.length > 0 && (
          <div className="w-full lg:w-[380px] flex-none flex flex-col gap-4">
            <h2 className="m-0 text-xs font-bold tracking-[2px] uppercase text-faint">
              À regarder aussi
            </h2>
            {/* Desktop : sidebar cards */}
            <div className="hidden lg:flex flex-col gap-3">
              {related.map((v) => (
                <SidebarCard key={v.slug} video={v} views={viewsOf(views, "videos", v.slug)} />
              ))}
            </div>
            {/* Mobile : grille classique */}
            <div className="lg:hidden grid grid-cols-2 gap-4">
              {related.slice(0, 4).map((v) => (
                <VideoCard key={v.slug} video={v} views={viewsOf(views, "videos", v.slug)} />
              ))}
            </div>

            {/* WhatsApp CTA */}
            <div className="rounded-[22px] bg-surface border-2 border-wagreen p-6 flex flex-col gap-3 mt-2">
              <div className="font-heading font-black text-lg uppercase">
                Tu étais là ce soir-là ?
              </div>
              <p className="m-0 text-muted text-sm leading-relaxed">
                Viens raconter ta version dans le groupe, ou rejoins-nous pour la prochaine.
              </p>
              <a
                href={site.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="self-start inline-flex items-center gap-2 px-5 py-3 rounded-full bg-wagreen text-dark font-extrabold text-sm no-underline hover:opacity-85"
              >
                <WhatsAppIcon />
                Rejoindre le groupe
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
