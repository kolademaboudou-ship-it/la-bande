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
  { src: "/galerie/19-chill.jpg", alt: "Chill entre potes" },
];

export default function Crew() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-12 md:pt-[100px] pb-4 md:pb-10">
      <div className="flex flex-wrap justify-between items-end gap-6 mb-5 md:mb-10">
        <h2 className="font-heading font-black text-[30px] md:text-[clamp(40px,6vw,72px)] tracking-tight md:tracking-[-2px] uppercase m-0 leading-[0.85]">
          La bande
        </h2>
        <p className="hidden md:block max-w-[380px] text-muted text-[17px] leading-relaxed m-0 mb-1">
          On assume tout. Clique sur quelqu&apos;un pour voir ses vidéos.
        </p>
      </div>

      {/* Mobile: grid 2 colonnes, overlay */}
      <div className="md:hidden grid grid-cols-2 gap-3">
        {members.map((m) => (
          <MemberCardOverlay key={m.slug} member={m} />
        ))}
      </div>

      {/* Desktop: 5 membres + bouton dernier membre */}
      <div className="hidden md:grid md:grid-cols-5 gap-5">
        {members.slice(0, 5).map((m, i) => (
          <FadeIn key={m.slug} delay={i * 100}>
            <MemberCard member={m} />
          </FadeIn>
        ))}
      </div>
      {members.length > 5 && (
        <div className="hidden md:flex justify-center mt-5">
          <FadeIn delay={600}>
            <Link
              href={`/la-bande/${members[members.length - 1].slug}`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border-2 border-line text-text font-semibold text-[15px] no-underline hover:opacity-85 transition-opacity"
            >
              Voir notre dernier membre →
            </Link>
          </FadeIn>
        </div>
      )}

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

function MemberCardOverlay({ member }: { member: (typeof members)[number] }) {
  return (
    <Link
      href={`/la-bande/${member.slug}`}
      className="relative aspect-[3/4] rounded-[20px] overflow-hidden no-underline block"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={member.photo}
        alt={member.name}
        className="absolute inset-0 w-full h-full object-cover"
      />
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-12 pb-3 px-3">
        <div className="font-heading font-bold text-white text-base leading-tight">
          {member.name}
        </div>
        {"alias" in member && (
          <div className="text-white/70 text-xs mt-0.5">
            aka {(member as { alias: string }).alias}
          </div>
        )}
      </div>
    </Link>
  );
}

function MemberCard({ member }: { member: (typeof members)[number] }) {
  return (
    <Link
      href={`/la-bande/${member.slug}`}
      className="card-hover flex flex-col gap-[14px] p-[14px] rounded-3xl bg-surface border border-line text-text no-underline h-full"
    >
      <div
        className="w-full aspect-square rounded-2xl overflow-hidden"
        style={{ background: member.color }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={member.photo} alt={member.name} className="w-full h-full object-cover" />
      </div>
      <div className="px-1 pb-[6px]">
        <div className="font-heading font-bold text-xl truncate">
          {member.name}
          {"alias" in member ? <span className="text-muted font-normal text-base"> aka {(member as { alias: string }).alias}</span> : null}
        </div>
        <div className="text-muted text-[13px] mt-[2px] truncate">{member.fullName}</div>
        <div className="mt-[4px] text-faint text-[14px]">{member.role}</div>
      </div>
    </Link>
  );
}
