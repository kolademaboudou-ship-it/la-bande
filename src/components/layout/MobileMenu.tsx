"use client";

import { useState } from "react";
import Link from "next/link";
import { site } from "@/data/site";
import { MenuIcon, CloseIcon } from "@/components/ui/Icons";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setOpen(!open)}
        aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
        className="flex-none w-12 h-12 rounded-full border-2 border-line bg-transparent text-text flex items-center justify-center cursor-pointer"
      >
        {open ? <CloseIcon /> : <MenuIcon />}
      </button>
      {open && (
        <nav className="absolute top-full left-0 right-0 z-50 mx-5 mt-2 p-3 rounded-3xl bg-surface border border-line flex flex-col gap-1">
          <Link
            href="/#evenements"
            onClick={() => setOpen(false)}
            className="p-4 rounded-2xl text-text no-underline font-semibold text-lg"
          >
            Les événements
          </Link>
          <Link
            href="/videos"
            onClick={() => setOpen(false)}
            className="p-4 rounded-2xl text-text no-underline font-semibold text-lg"
          >
            Toutes les vidéos
          </Link>
          <a
            href={site.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="p-4 rounded-2xl bg-wagreen text-dark no-underline font-bold text-lg"
          >
            Rejoindre le groupe WhatsApp
          </a>
        </nav>
      )}
    </>
  );
}
