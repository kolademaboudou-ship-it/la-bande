import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";

function formatMeetupDate(dateStr: string): string {
  const date = new Date(dateStr + "T00:00:00");
  return date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default function NextMeetup() {
  const meetup = site.nextMeetup;
  if (!meetup) return null;

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pb-8 md:pb-12">
      <FadeIn>
        <div className="rounded-[22px] md:rounded-[28px] border-2 border-hl/30 bg-surface p-5 md:p-8 flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-8">
          <div className="flex-1 min-w-0">
            <p className="m-0 mb-1 font-bold tracking-[2px] uppercase text-xs text-hl">
              Prochaine rencontre
            </p>
            <h3 className="m-0 font-heading font-black text-xl md:text-2xl uppercase tracking-tight">
              {meetup.label}
            </h3>
            <p className="m-0 mt-2 text-muted text-sm md:text-base">
              {formatMeetupDate(meetup.date)} à {meetup.time}
            </p>
          </div>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-wagreen text-dark font-bold text-sm md:text-base no-underline hover:opacity-85 whitespace-nowrap"
          >
            <WhatsAppIcon size={18} />
            J&apos;y serai !
          </a>
        </div>
      </FadeIn>
    </section>
  );
}
