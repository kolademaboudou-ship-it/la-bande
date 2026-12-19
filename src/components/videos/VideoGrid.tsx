"use client";

import { useSearchParams } from "next/navigation";
import { videos } from "@/data/videos";
import { events, type EventSlug } from "@/data/events";
import type { MemberSlug } from "@/data/members";
import { filterVideos } from "@/lib/filters";
import VideoCard from "./VideoCard";
import EmptyState from "./EmptyState";

export default function VideoGrid() {
  const searchParams = useSearchParams();
  const eventSlug = (searchParams.get("evenement") as EventSlug) || null;
  const memberSlug = (searchParams.get("avec") as MemberSlug) || null;
  const q = searchParams.get("q") ?? "";

  const filtered = filterVideos(videos, eventSlug, memberSlug, q);
  const event = eventSlug ? events.find((e) => e.slug === eventSlug) : null;

  return (
    <>
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-14 md:pt-14 pb-6">
        <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
          {event ? (event.kind === "evenement" ? "Événement" : "Entre nous") : "Les archives complètes"}
        </p>
        <h1 className="font-heading font-black text-[clamp(36px,8vw,104px)] leading-[0.95] tracking-[-2px] md:tracking-[-3px] uppercase m-0">
          {event ? event.name : "Toutes les vidéos"}
        </h1>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pb-4">
        <div className="flex flex-wrap gap-4 items-center justify-between">
          <div className="text-muted text-base font-semibold">
            {filtered.length} {filtered.length > 1 ? "vidéos" : "vidéo"}
          </div>
        </div>
      </section>

      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 pb-20">
        {filtered.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 md:gap-x-6 md:gap-y-8">
            {filtered.map((v) => (
              <VideoCard key={v.slug} video={v} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
