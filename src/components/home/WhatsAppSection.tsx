import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";
import TypeWriter from "@/components/ui/TypeWriter";

const bubbles = [
  { name: "Vibrooo", color: "text-pink", side: "left" as const, text: "On va aux Vodun Days ou pas ?", delay: 300 },
  { name: null, color: null, side: "right" as const, text: "Évidemment. Je ramène la caméra 🎥", delay: 1800 },
  { name: "Junior", color: "text-hl", side: "left" as const, text: "Et ce week-end, c'est chez qui ?", delay: 3200 },
  { name: "Papa", color: "text-[#B78CFF]", side: "right" as const, text: "Chez moi. Ramenez la viande 🍖", delay: 4600 },
  { name: "Vibrooo", color: "text-pink", side: "left" as const, text: "Qui filme cette fois ? 😂", delay: 5800 },
  { name: null, color: null, side: "right" as const, text: "Stéphane, comme d'hab", delay: 7000 },
  { name: "Junior", color: "text-hl", side: "left" as const, text: "Préparez-vous, ça va être chaud 🔥", delay: 8200 },
] as const;

export default function WhatsAppSection() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-8 md:pt-[60px] pb-24 md:pb-[120px]">
      <FadeIn>
      <div className="rounded-[28px] md:rounded-[36px] bg-surface border-2 border-line p-6 md:p-[clamp(28px,5vw,64px)] flex flex-col md:flex-row flex-wrap gap-4 md:gap-12 items-center md:justify-between">
        <div className="flex-[1_1_420px] min-w-0">
          <p className="m-0 mb-4 font-bold tracking-[2px] uppercase text-xs md:text-sm text-wa">
            Le groupe WhatsApp
          </p>
          <h2 className="m-0 font-heading font-black text-[26px] md:text-[clamp(36px,5vw,64px)] leading-none md:leading-[0.98] tracking-tight md:tracking-[-2px] uppercase">
            Tu veux chiller avec nous ?
          </h2>
          <p className="mt-4 md:mt-6 mb-6 md:mb-8 text-[15px] md:text-lg leading-relaxed max-w-[480px] text-muted">
            On s&apos;organise pour le prochain événement, on prévoit le week-end et on poste les vidéos avant tout le monde.
          </p>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-6 md:px-8 py-4 md:py-5 rounded-full bg-wagreen text-dark font-extrabold text-base md:text-lg no-underline hover:opacity-85"
          >
            <WhatsAppIcon size={22} />
            Rejoindre le groupe WhatsApp
          </a>
        </div>
        {/* Mobile: horizontal scroll / Desktop: vertical stack */}
        <div className="w-full md:w-auto md:flex-[0_1_380px]">
          <div className="flex md:flex-col gap-3 overflow-x-auto md:overflow-x-visible hide-scrollbar pb-2 md:pb-0">
            {bubbles.map((b, i) => (
              <div
                key={i}
                className={`flex-none w-[260px] md:w-auto md:max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] text-sm md:text-base ${
                  b.side === "left"
                    ? "md:self-start rounded-[16px_16px_16px_4px] md:rounded-[20px_20px_20px_6px] bg-surface2"
                    : "md:self-end rounded-[16px_16px_4px_16px] md:rounded-[20px_20px_6px_20px] bg-wagreen text-dark font-medium"
                }`}
              >
                {b.name && <><b className={b.color!}>{b.name}</b><br /></>}
                <TypeWriter text={b.text} delay={b.delay} />
              </div>
            ))}
          </div>
        </div>
      </div>
      </FadeIn>
    </section>
  );
}
