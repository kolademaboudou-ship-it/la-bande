import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";
import TypeWriter from "@/components/ui/TypeWriter";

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
        <div className="flex-[0_1_380px] flex flex-col gap-3 w-full md:w-auto">
          {/* Vibrooo */}
          <div className="self-start max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_16px_4px] md:rounded-[20px_20px_20px_6px] bg-surface2 text-sm md:text-base">
            <b className="text-pink">Vibrooo</b><br />
            <TypeWriter text="On va aux Vodun Days ou pas ?" delay={300} />
          </div>
          {/* Réponse verte */}
          <div className="self-end max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_4px_16px] md:rounded-[20px_20px_6px_20px] bg-wagreen text-dark text-sm md:text-base font-medium">
            <TypeWriter text="Évidemment. Je ramène la caméra 🎥" delay={1800} />
          </div>
          {/* Junior */}
          <div className="self-start max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_16px_4px] md:rounded-[20px_20px_20px_6px] bg-surface2 text-sm md:text-base">
            <b className="text-hl">Junior</b><br />
            <TypeWriter text="Et ce week-end, c'est chez qui ?" delay={3200} />
          </div>
          {/* Papa */}
          <div className="self-end max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_4px_16px] md:rounded-[20px_20px_6px_20px] bg-wagreen text-dark text-sm md:text-base font-medium">
            <TypeWriter text="Chez moi. Ramenez la viande 🍖" delay={4800} />
          </div>
          {/* Vibrooo encore */}
          <div className="self-start max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_16px_4px] md:rounded-[20px_20px_20px_6px] bg-surface2 text-sm md:text-base">
            <b className="text-pink">Vibrooo</b><br />
            <TypeWriter text="Qui filme cette fois ? 😂" delay={6200} />
          </div>
        </div>
      </div>
      </FadeIn>
    </section>
  );
}
