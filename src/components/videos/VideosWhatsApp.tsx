import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";

export default function VideosWhatsApp() {
  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pb-24 md:pb-[100px]">
      <div className="rounded-[28px] bg-wagreen text-dark p-8 md:py-8 md:px-10 flex flex-wrap gap-6 items-center justify-between">
        <div className="font-heading font-black text-[clamp(20px,3vw,34px)] uppercase tracking-tight flex-[1_1_400px]">
          Tu étais au même événement ? Viens dans le groupe.
        </div>
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 px-7 py-[18px] rounded-full bg-dark text-[#F4F0FA] font-bold text-[17px] no-underline hover:opacity-85"
        >
          <WhatsAppIcon />
          Rejoindre le groupe WhatsApp
        </a>
      </div>
    </section>
  );
}
