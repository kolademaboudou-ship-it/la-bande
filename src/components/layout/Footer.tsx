import { site } from "@/data/site";

export default function Footer() {
  return (
    <footer className="border-t border-line px-5 md:px-8 py-10 md:py-14 pb-28 md:pb-14">
      <div className="max-w-[1280px] mx-auto flex flex-wrap gap-6 justify-between items-center">
        <div className="font-heading font-black text-[26px] md:text-[40px] uppercase tracking-tight">
          À la prochaine<span className="text-hl">.</span>
        </div>
        <div className="flex gap-3 flex-wrap">
          <a
            href={site.tiktok}
            target="_blank"
            rel="noopener noreferrer"
            className="px-[18px] md:px-[22px] py-3 md:py-[14px] rounded-full border-2 border-line text-text no-underline font-semibold hover:opacity-85"
          >
            TikTok
          </a>
          <a
            href={site.youtube}
            target="_blank"
            rel="noopener noreferrer"
            className="px-[18px] md:px-[22px] py-3 md:py-[14px] rounded-full border-2 border-line text-text no-underline font-semibold hover:opacity-85"
          >
            YouTube
          </a>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="px-[18px] md:px-[22px] py-3 md:py-[14px] rounded-full border-2 border-wa text-wa no-underline font-bold hover:opacity-85"
          >
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
