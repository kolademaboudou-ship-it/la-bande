import { notFound } from "next/navigation";
import Link from "next/link";
import type { Metadata } from "next";
import { members } from "@/data/members";
import { getAllVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { viewsOf } from "@/lib/track-view";
import type { MemberSlug } from "@/data/members";
import VideoCard from "@/components/videos/VideoCard";
import FadeIn from "@/components/ui/FadeIn";
import MasonryGallery from "@/components/ui/MasonryGallery";
import { ArrowLeftIcon, ArrowRightIcon, CameraIcon } from "@/components/ui/Icons";
import ShareButton from "@/components/video/ShareButton";

export function generateStaticParams() {
  return members.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const member = members.find((m) => m.slug === slug);
  if (!member) return {};
  return {
    title: `${member.name} — La Bande`,
    description: member.bio,
    openGraph: {
      title: `${member.name} — La Bande`,
      description: member.bio,
      images: [member.photo],
    },
  };
}

export default async function MemberPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const member = members.find((m) => m.slug === slug);
  if (!member) notFound();

  const [videos, views] = await Promise.all([getAllVideos(), getViewCounts()]);
  const memberVideos = videos.filter((v) =>
    v.people.includes(slug as MemberSlug)
  );
  const otherMembers = members.filter((m) => m.slug !== slug);

  return (
    <>
      {/* Hero */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 pb-12 md:pb-20">
        <Link
          href="/#la-bande"
          className="inline-flex items-center gap-2 min-h-[44px] text-muted no-underline font-semibold mb-6 hover:opacity-85"
        >
          <ArrowLeftIcon />
          La bande
        </Link>

        <div className="flex flex-col md:flex-row gap-8 md:gap-14 items-start">
          {/* Photo / color block */}
          <div
            className="w-full md:w-[340px] aspect-square rounded-[32px] flex-none overflow-hidden"
            style={{ background: member.color }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 flex flex-col gap-6 md:pt-4">
            <div>
              <p
                className="m-0 mb-3 text-sm font-bold uppercase tracking-[2px]"
                style={{ color: member.color }}
              >
                {member.role}
              </p>
              <h1 className="m-0 font-heading font-black text-[clamp(48px,8vw,96px)] leading-none tracking-[-2px] uppercase">
                {member.name}
              </h1>
              <p className="m-0 mt-2 text-muted text-base">
                {member.fullName}{"alias" in member ? ` alias ${(member as { alias: string }).alias}` : ""}
              </p>
            </div>
            <p className="text-lg md:text-xl leading-relaxed text-muted max-w-[560px]">
              {member.bio}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                href={`/videos?avec=${member.slug}`}
                className="inline-flex items-center gap-[10px] px-7 py-4 rounded-full bg-lime text-dark font-bold no-underline hover:opacity-85"
              >
                Toutes ses vidéos
                <ArrowRightIcon />
              </Link>
              {"gallery" in member && (
                <a
                  href="#photos"
                  className="inline-flex items-center gap-[10px] px-7 py-4 rounded-full border-2 border-line bg-transparent text-text font-bold no-underline hover:opacity-85"
                >
                  <CameraIcon />
                  Voir ses photos
                </a>
              )}
              <ShareButton />
            </div>
          </div>
        </div>
      </section>

      {/* Videos */}
      {memberVideos.length > 0 && (
        <section className="max-w-[1280px] mx-auto px-5 md:px-8 pb-12 md:pb-20">
          <h2 className="m-0 mb-8 font-heading font-black text-[clamp(26px,4vw,48px)] tracking-tight uppercase">
            Ses vidéos
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 md:gap-6">
            {memberVideos.map((v, i) => (
              <FadeIn key={v.slug} delay={i * 80}>
                <VideoCard video={v} views={viewsOf(views, "videos", v.slug)} />
              </FadeIn>
            ))}
          </div>
        </section>
      )}

      {/* Photo gallery */}
      {"gallery" in member && (
        <section id="photos" className="max-w-[1280px] mx-auto px-5 md:px-8 pb-12 md:pb-20 scroll-mt-24">
          <h2 className="m-0 mb-8 font-heading font-black text-[clamp(26px,4vw,48px)] tracking-tight uppercase">
            Photos
          </h2>
          <MasonryGallery slug={member.slug} count={(member as { gallery: number }).gallery} videos={"galleryVideos" in member ? (member as { galleryVideos: number }).galleryVideos : 0} />
        </section>
      )}

      {/* Other members */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pb-24 md:pb-[120px]">
        <h2 className="m-0 mb-8 font-heading font-black text-[clamp(26px,4vw,48px)] tracking-tight uppercase">
          Les autres
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 md:gap-5">
          {otherMembers.map((m, i) => (
            <FadeIn key={m.slug} delay={i * 80}>
              <Link
                href={`/la-bande/${m.slug}`}
                className="card-hover flex flex-col gap-3 p-3 md:p-[14px] rounded-[20px] md:rounded-3xl bg-surface border border-line text-text no-underline"
              >
                <div
                  className="w-full aspect-square rounded-[14px] md:rounded-2xl overflow-hidden"
                  style={{ background: m.color }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={m.photo} alt={m.name} className="w-full h-full object-cover" />
                </div>
                <div className="px-1 pb-1">
                  <div className="font-heading font-bold text-base md:text-xl">
                    {m.name}
                  </div>
                  <div className="mt-1 text-muted text-sm">{m.role}</div>
                </div>
              </Link>
            </FadeIn>
          ))}
        </div>
      </section>
    </>
  );
}
