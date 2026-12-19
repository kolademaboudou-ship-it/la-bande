import Link from "next/link";
import { site } from "@/data/site";
import { WhatsAppIcon } from "@/components/ui/Icons";
import ThemeToggle from "@/components/ui/ThemeToggle";
import MobileMenu from "./MobileMenu";

export default function Header() {
  return (
    <header className="relative max-w-[1280px] mx-auto px-5 md:px-8 py-4 md:py-6 flex items-center justify-between gap-4">
      <Link
        href="/"
        className="font-heading font-black text-[19px] md:text-[22px] text-text no-underline tracking-tight"
      >
        LA BANDE<span className="text-hl">.</span>
      </Link>

      {/* Desktop nav */}
      <nav className="hidden md:flex flex-wrap gap-2 items-center">
        <Link href="/#evenements" className="px-[18px] py-3 rounded-full text-text no-underline font-semibold hover:opacity-85">
          Les événements
        </Link>
        <Link href="/videos" className="px-[18px] py-3 rounded-full text-text no-underline font-semibold hover:opacity-85">
          Les vidéos
        </Link>
        <ThemeToggle />
        <a
          href={site.whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex gap-2 items-center px-[18px] py-3 rounded-full bg-wagreen text-dark no-underline font-bold hover:opacity-85"
        >
          <WhatsAppIcon size={18} />
          Rejoindre le groupe
        </a>
      </nav>

      {/* Mobile nav */}
      <div className="flex md:hidden gap-2">
        <ThemeToggle />
        <MobileMenu />
      </div>
    </header>
  );
}
