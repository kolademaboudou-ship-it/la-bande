import type { Metadata } from "next";
import { getAllVideos } from "@/lib/videos";
import ManageVideos from "@/components/publish/ManageVideos";

export const metadata: Metadata = {
  title: "Gérer les vidéos — La Bande",
  robots: { index: false },
};

export default async function ManagePage() {
  const allVideos = await getAllVideos();

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 md:pt-14 pb-24 overflow-hidden">
      <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
        Réservé à la bande
      </p>
      <h1 className="font-heading font-black text-[clamp(24px,5vw,56px)] leading-[0.95] tracking-[-1px] uppercase m-0 mb-10">
        Gérer les vidéos
      </h1>
      <ManageVideos allVideos={allVideos} />
    </section>
  );
}
