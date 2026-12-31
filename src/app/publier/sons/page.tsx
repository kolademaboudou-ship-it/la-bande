import type { Metadata } from "next";
import Link from "next/link";
import SoundUpload from "@/components/publish/SoundUpload";
import { getStorageUsage } from "@/app/publier/actions";

export const metadata: Metadata = {
  title: "Gérer les sons — La Bande",
  robots: { index: false },
};

export default async function SoundsPage() {
  const storage = await getStorageUsage();

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 md:pt-14 pb-24">
      <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
        Réservé à la bande
      </p>
      <h1 className="font-heading font-black text-[clamp(36px,8vw,72px)] leading-[0.95] tracking-[-2px] md:tracking-[-3px] uppercase m-0 mb-10">
        Gérer les sons
      </h1>
      <SoundUpload initialStorage={storage} />
      <div className="mt-8">
        <Link href="/publier" className="text-sm font-semibold text-muted hover:text-text no-underline">
          ← Retour à la publication
        </Link>
      </div>
    </section>
  );
}
