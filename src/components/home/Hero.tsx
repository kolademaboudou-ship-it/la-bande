import Link from "next/link";
import { PlayIcon } from "@/components/ui/Icons";
import { getAllVideos } from "@/lib/videos";

export default async function Hero() {
  const count = (await getAllVideos()).length;
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-7 md:pt-[72px] pb-14 md:pb-24 relative">
      <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
        Archives officielles du n&apos;importe quoi
      </p>
      <h1 className="font-heading font-black text-[50px] md:text-[clamp(56px,10vw,148px)] leading-[0.92] tracking-[-2px] md:tracking-[-4px] uppercase m-0">
        On chill.<br />
        On danse.<br />
        <span className="text-hl">On filme tout.</span>
      </h1>

      <div className="flex flex-col md:flex-row flex-wrap gap-6 md:gap-10 md:items-end md:justify-between mt-6 md:mt-12">
        <p className="max-w-[540px] text-base md:text-xl leading-relaxed text-muted m-0">
          Vodun Days, Weloveya, Chill &amp; Groove, Eat &amp; Drink,
          Cotonou Barbecue, nos chills du week-end et nos moments détente :
          on filme tout, on regrette un peu.
        </p>
        <div className="flex flex-col md:flex-row gap-3">
          <Link
            href="/videos"
            className="flex items-center justify-center gap-[10px] h-14 md:h-auto md:px-7 md:py-[18px] rounded-full bg-lime text-dark font-bold text-[17px] no-underline hover:opacity-85"
          >
            <PlayIcon size={16} />
            Voir les dégâts
          </Link>
          <a
            href="#evenements"
            className="flex items-center justify-center h-14 md:h-auto md:px-[26px] md:py-4 rounded-full border-2 border-line text-text font-semibold text-[17px] no-underline hover:opacity-85"
          >
            Par événement
          </a>
        </div>
      </div>

      {/* Video count badge */}
      <div className="absolute -top-10 right-3 md:top-16 md:right-10 w-[72px] h-[72px] md:w-[150px] md:h-[150px] rounded-full bg-hotpink text-dark flex flex-col items-center justify-center text-center font-heading font-black text-[10px] md:text-[15px] leading-tight -rotate-[6deg] md:-rotate-6 z-10">
        <span className="text-[28px] md:text-[44px] leading-none">{count}</span>
        <span>VIDÉOS</span>
        <span className="hidden md:block">SANS FILTRE</span>
      </div>
    </section>
  );
}
