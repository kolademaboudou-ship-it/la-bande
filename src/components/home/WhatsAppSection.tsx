import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import FadeIn from "@/components/ui/FadeIn";
import ChatBubbles from "@/components/home/ChatBubbles";

export default function WhatsAppSection() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-8 md:pt-[60px] pb-24 md:pb-[120px]">
      <FadeIn>
      <div className="rounded-[28px] md:rounded-[36px] bg-surface border-2 border-line p-6 md:p-[clamp(28px,5vw,64px)] flex flex-col md:flex-row gap-4 md:gap-12 md:items-center md:justify-between">
        <div className="flex-[1_1_420px] min-w-0 text-center md:text-left">
          <p className="m-0 mb-4 font-bold tracking-[2px] uppercase text-xs md:text-sm text-wa">
            Le groupe WhatsApp
          </p>
          <h2 className="m-0 font-heading font-black text-[26px] md:text-[clamp(36px,5vw,64px)] leading-none md:leading-[0.98] tracking-tight md:tracking-[-2px] uppercase">
            Tu veux chiller avec nous ?
          </h2>
          <p className="mt-4 md:mt-6 mb-4 md:mb-8 text-[15px] md:text-lg leading-relaxed max-w-[480px] md:max-w-[480px] mx-auto md:mx-0 text-muted">
            On s&apos;organise pour le prochain événement, on prévoit le week-end et on poste les vidéos avant tout le monde.
          </p>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-3 px-6 md:px-8 py-3 md:py-5 rounded-full bg-wagreen text-dark font-extrabold text-base md:text-lg no-underline hover:opacity-85"
          >
            <WhatsAppIcon size={22} />
            <span className="md:hidden">Rejoindre notre groupe</span>
            <span className="hidden md:inline">Rejoindre le groupe WhatsApp</span>
          </a>
        </div>
        <ChatBubbles />
      </div>
      </FadeIn>
    </section>
  );
}
