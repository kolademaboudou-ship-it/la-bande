import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";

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
          <div className="self-start max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_16px_4px] md:rounded-[20px_20px_20px_6px] bg-surface2 text-sm md:text-base">
            <b className="text-pink">Koladé</b>
            <span className="md:hidden"> · On va aux Vodun Days ?</span>
            <span className="hidden md:inline"><br />On va aux Vodun Days ou pas ?</span>
          </div>
          <div className="self-end max-w-[300px] px-[14px] md:px-[18px] py-[10px] md:py-[14px] rounded-[16px_16px_4px_16px] md:rounded-[20px_20px_6px_20px] bg-wagreen text-dark text-sm md:text-base font-medium">
            Évidemment<span className="hidden md:inline">. Je ramène la caméra</span>
          </div>
          <div className="hidden md:block self-start max-w-[300px] px-[18px] py-[14px] rounded-[20px_20px_20px_6px] bg-surface2 text-base">
            <b className="text-hl">Rossoul</b><br />Et ce week-end, c&apos;est chez qui ?
          </div>
        </div>
      </div>
      </FadeIn>
    </section>
  );
}
