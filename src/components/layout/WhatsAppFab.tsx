import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";

export default function WhatsAppFab() {
  return (
    <>
      {/* Desktop: round floating button */}
      <a
        href={site.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Rejoindre le groupe WhatsApp"
        className="hidden md:flex fixed right-7 bottom-7 w-16 h-16 rounded-full bg-wagreen text-dark items-center justify-center shadow-[0_10px_30px_var(--shadow)] z-10 hover:opacity-85"
      >
        <WhatsAppIcon size={30} />
      </a>

      {/* Mobile: bottom bar */}
      <div className="md:hidden fixed left-0 right-0 bottom-0 px-4 pb-5 pt-3 z-10">
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-[10px] h-14 rounded-full bg-wagreen text-dark font-extrabold text-[17px] no-underline shadow-[0_8px_24px_var(--shadow)]"
        >
          <WhatsAppIcon />
          Rejoindre le groupe WhatsApp
        </a>
      </div>
    </>
  );
}
