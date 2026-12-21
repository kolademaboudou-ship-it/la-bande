import Link from "next/link";
import { events } from "@/data/events";
import { videoCounts } from "@/lib/videos";
import { ArrowRightIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";

export default async function EventsGrid() {
  const counts = await videoCounts();

  return (
    <section id="evenements" className="max-w-[1280px] mx-auto px-5 md:px-8 pt-16 md:pt-[120px] pb-4 md:pb-10">
      <div className="flex flex-wrap justify-between items-end gap-6 mb-5 md:mb-12">
        <h2 className="font-heading font-black text-[30px] md:text-[clamp(40px,6vw,72px)] tracking-tight md:tracking-[-2px] uppercase m-0">
          Les événements
        </h2>
        <p className="hidden md:block max-w-[400px] text-muted text-[17px] leading-relaxed m-0">
          Les grosses soirées du Bénin et nos moments entre nous. Choisis où tu veux regarder.
        </p>
        <p className="md:hidden text-muted text-[15px] m-0">Glisse pour tout voir.</p>
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="md:hidden hide-scrollbar flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory">
        {events.map((e) => (
          <EventCard key={e.slug} event={e} count={counts.get(e.slug) ?? 0} className="flex-none w-[220px] min-h-[160px] snap-start" />
        ))}
      </div>

      {/* Desktop: grid */}
      <div className="hidden md:grid grid-cols-[repeat(auto-fill,minmax(280px,1fr))] gap-5">
        {events.map((e, i) => (
          <FadeIn key={e.slug} delay={i * 80}>
            <EventCard event={e} count={counts.get(e.slug) ?? 0} className="min-h-[210px]" />
          </FadeIn>
        ))}
      </div>
    </section>
  );
}

function EventCard({
  event,
  count,
  className = "",
}: {
  event: (typeof events)[number];
  count: number;
  className?: string;
}) {
  const kindLabel = event.kind === "evenement" ? "Événement" : "Entre nous";

  return (
    <Link
      href={`/videos?evenement=${event.slug}`}
      className={`card-hover p-5 md:p-7 rounded-[22px] md:rounded-[28px] text-dark no-underline flex flex-col justify-between gap-4 md:gap-6 ${className}`}
      style={{ background: event.color }}
    >
      <span className="self-start px-[10px] md:px-3 py-1 rounded-full bg-dark text-[#F4F0FA] text-xs md:text-[13px] font-bold">
        {kindLabel}
      </span>
      <div>
        <div className="font-heading font-black text-[22px] md:text-[32px] leading-none uppercase tracking-tight">
          {event.name}
        </div>
        <div className="mt-2 md:mt-3 flex items-center gap-2 font-bold text-sm md:text-base">
          {count} {count > 1 ? "vidéos" : "vidéo"}
          <ArrowRightIcon />
        </div>
      </div>
    </Link>
  );
}
