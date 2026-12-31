import Link from "next/link";
import { members } from "@/data/members";
import FadeIn from "@/components/ui/FadeIn";

const GALLERY = [
  { src: "/galerie/01-trio.jpg", alt: "Stéphane, Koladé et Rossoul", wide: true },
  { src: "/galerie/04-rossoul-pose.jpg", alt: "Rossoul" },
  { src: "/galerie/03-foule.jpg", alt: "Dans la foule" },
  { src: "/galerie/07-groupe.jpg", alt: "La bande au complet", wide: true },
  { src: "/galerie/08-statue.jpg", alt: "Devant la statue" },
  { src: "/galerie/06-selfie.jpg", alt: "Selfie" },
  { src: "/galerie/02-profil.jpg", alt: "De profil" },
  { src: "/galerie/10-grimace.jpg", alt: "Grimaces", wide: true },
  { src: "/galerie/12-festival.jpg", alt: "Au festival" },
  { src: "/galerie/13-feux.jpg", alt: "Feux d'artifice" },
  { src: "/galerie/14-magasin.jpg", alt: "Au magasin" },
  { src: "/galerie/15-magasin2.jpg", alt: "Shopping", wide: true },
  { src: "/galerie/16-kokis-menu.jpg", alt: "Chez Koki's", wide: true },
  { src: "/galerie/17-kokis.jpg", alt: "Au resto" },
  { src: "/galerie/18-kokis2.jpg", alt: "Chill au resto", wide: true },
];

export default function Crew() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-12 md:pt-[100px] pb-4 md:pb-10">
      <div className="flex flex-wrap justify-between items-end gap-6 mb-5 md:mb-10">
        <h2 className="font-heading font-black text-[30px] md:text-[clamp(40px,6vw,72px)] tracking-tight md:tracking-[-2px] uppercase m-0">
          La bande
        </h2>
        <p className="hidden md:block max-w-[380px] text-muted text-[17px] leading-relaxed m-0">
          Aucun d&apos;entre nous n&apos;est responsable. Clique sur quelqu&apos;un pour voir ses vidéos.
        </p>
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="md:hidden hide-scrollbar flex gap-3 overflow-x-auto pb-2">
        {members.map((m) => (
          <MemberCard key={m.slug} member={m} className="flex-none w-[140px]" />
        ))}
      </div>

      {/* Desktop: grid */}
      <div className="hidden md:grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-5">
        {members.map((m, i) => (
          <FadeIn key={m.slug} delay={i * 100}>
            <MemberCard member={m} />
          </FadeIn>
        ))}
      </div>

      {/* Galerie photo défilante */}
      <div className="mt-6 md:mt-10 overflow-hidden">
        <div className="flex gap-3 md:gap-4 animate-gallery-scroll motion-reduce:animate-none w-max">
          {[...GALLERY, ...GALLERY].map((p, i) => (
            <div key={i} className={`flex-none rounded-[22px] md:rounded-[28px] overflow-hidden ${p.wide ? "w-[320px] md:w-[480px]" : "w-[220px] md:w-[300px]"}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.src} alt={p.alt} className="w-full h-[280px] md:h-[380px] object-cover object-center" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function MemberCard({
  member,
  className = "",
}: {
  member: (typeof members)[number];
  className?: string;
}) {
  return (
    <Link
      href={`/la-bande/${member.slug}`}
      className={`card-hover flex flex-col gap-[10px] md:gap-[14px] p-[10px] md:p-[14px] rounded-[20px] md:rounded-3xl bg-surface border border-line text-text no-underline ${className}`}
    >
      <div
        className="w-full aspect-square rounded-[14px] md:rounded-2xl overflow-hidden"
        style={{ background: member.color }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
      </div>
      <div className="px-1 pb-1 md:pb-[6px]">
        <div className="font-heading font-bold text-base md:text-xl">
          {member.name}
          {"alias" in member ? <span className="text-muted font-normal text-sm md:text-base"> aka {(member as { alias: string }).alias}</span> : null}
        </div>
        <div className="hidden md:block text-muted text-[13px] mt-[2px]">{member.fullName}</div>
        <div className="hidden md:block mt-[4px] text-faint text-[14px]">{member.role}</div>
      </div>
    </Link>
  );
}
