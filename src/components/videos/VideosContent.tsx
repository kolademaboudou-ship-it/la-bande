"use client";

import { useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import type { Video } from "@/data/types";
import { events, type EventSlug } from "@/data/events";
import { members, type MemberSlug } from "@/data/members";
import { filterVideos } from "@/lib/filters";
import { trackView, viewsOf } from "@/lib/track-view";
import type { ViewCounts } from "@/lib/view-types";
import { SearchIcon } from "@/components/ui/Icons";
import ViewCount from "@/components/ui/ViewCount";
import VideoCard from "./VideoCard";
import VideosWhatsApp from "./VideosWhatsApp";

export default function VideosContent({ videos, views }: { videos: Video[]; views: ViewCounts | null }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const eventSlug = (searchParams.get("evenement") as EventSlug) || null;
  const memberSlug = (searchParams.get("avec") as MemberSlug) || null;
  const q = searchParams.get("q") ?? "";

  const filtered = filterVideos(videos, eventSlug, memberSlug, q);
  const event = eventSlug ? events.find((e) => e.slug === eventSlug) : null;
  const openedEvent = event?.slug;
  const eventViews = openedEvent && viewsOf(views, "evenements", openedEvent);

  useEffect(() => {
    if (openedEvent) trackView("evenements", openedEvent);
  }, [openedEvent]);

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`/videos?${params.toString()}`, { scroll: false });
  }

  function reset() {
    router.replace("/videos");
  }

  const evEvents = events.filter((e) => e.kind === "evenement");
  const evEntreNous = events.filter((e) => e.kind === "entre-nous");

  return (
    <>
      {/* Heading */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 md:pt-14 pb-6">
        <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
          {event ? (event.kind === "evenement" ? "Événement" : "Entre nous") : "Les archives complètes"}
        </p>
        <h1 className="font-heading font-black text-[clamp(36px,8vw,104px)] leading-[0.95] tracking-[-2px] md:tracking-[-3px] uppercase m-0">
          {event ? event.name : "Toutes les vidéos"}
        </h1>
        <div className="flex flex-wrap gap-4 items-center justify-between mt-6 md:mt-10">
          <label className="flex-[1_1_360px] max-w-[520px] flex items-center gap-3 px-5 h-14 rounded-full bg-surface border-2 border-line">
            <SearchIcon />
            <input
              aria-label="Chercher une vidéo"
              value={q}
              onChange={(e) => setParam("q", e.target.value || null)}
              placeholder="Chercher une vidéo, un pote, une bêtise…"
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-text font-medium text-base font-body"
            />
          </label>
          <div className="flex items-center gap-4 text-muted text-base font-semibold">
            {typeof eventViews === "number" && <ViewCount views={eventViews} />}
            {filtered.length} {filtered.length > 1 ? "vidéos" : "vidéo"}
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-2 flex flex-col gap-3">
        <FilterRow label="Événements">
          <Chip label="Tout" active={!eventSlug} color="#C6FF3D" onClick={() => setParam("evenement", null)} />
          {evEvents.map((e) => (
            <Chip key={e.slug} label={e.name} active={eventSlug === e.slug} color={e.color} onClick={() => setParam("evenement", eventSlug === e.slug ? null : e.slug)} />
          ))}
        </FilterRow>
        <FilterRow label="Entre nous">
          {evEntreNous.map((e) => (
            <Chip key={e.slug} label={e.name} active={eventSlug === e.slug} color={e.color} onClick={() => setParam("evenement", eventSlug === e.slug ? null : e.slug)} />
          ))}
        </FilterRow>
        <FilterRow label="Avec">
          {members.map((m) => (
            <button
              key={m.slug}
              onClick={() => setParam("avec", memberSlug === m.slug ? null : m.slug)}
              className="flex-none min-h-[44px] pl-[6px] pr-4 rounded-full font-semibold text-[15px] cursor-pointer inline-flex items-center gap-2 border-2"
              style={
                memberSlug === m.slug
                  ? { background: "var(--text)", color: "var(--bg)", borderColor: "var(--text)" }
                  : { background: "transparent", color: "var(--text)", borderColor: "var(--line)" }
              }
            >
              <span className="w-[30px] h-[30px] rounded-full flex-none" style={{ background: m.color }} />
              {m.name}
            </button>
          ))}
        </FilterRow>
      </section>

      {/* Grid */}
      <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 pb-20">
        {filtered.length === 0 ? (
          <div className="py-20 px-6 text-center rounded-[28px] border-2 border-dashed border-line">
            <div className="font-heading font-black text-[32px]">Rien trouvé.</div>
            <p className="mt-3 mb-6 text-muted text-[17px]">Même nous, on n&apos;a pas encore fait ça. Pour l&apos;instant.</p>
            <button onClick={reset} className="min-h-12 px-6 rounded-full border-0 bg-lime text-dark font-bold text-base font-body cursor-pointer">
              Tout réafficher
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-[repeat(auto-fill,minmax(260px,1fr))] gap-5 md:gap-x-6 md:gap-y-8">
            {filtered.map((v) => (
              <VideoCard key={v.slug} video={v} views={viewsOf(views, "videos", v.slug)} />
            ))}
          </div>
        )}
      </section>

      <VideosWhatsApp />
    </>
  );
}

function FilterRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-[10px] items-center overflow-x-auto hide-scrollbar">
      <span className="hidden md:block w-[110px] flex-none text-faint text-[13px] font-bold uppercase tracking-[1px]">
        {label}
      </span>
      {children}
    </div>
  );
}

function Chip({ label, active, color, onClick }: { label: string; active: boolean; color: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="flex-none min-h-[44px] px-[18px] rounded-full font-semibold text-[15px] cursor-pointer border-2 whitespace-nowrap"
      style={active ? { background: color, color: "#0E0B14", borderColor: color } : { background: "transparent", color: "var(--text)", borderColor: "var(--line)" }}
    >
      {label}
    </button>
  );
}
