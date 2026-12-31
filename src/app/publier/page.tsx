import type { Metadata } from "next";
import Link from "next/link";
import { getStorageUsage } from "./actions";
import PublishForm from "@/components/publish/PublishForm";

export const metadata: Metadata = {
  title: "Publier une vidéo — La Bande",
  robots: { index: false },
};

export default async function PublishPage() {
  const storage = await getStorageUsage();

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 pt-6 md:pt-14 pb-24">
      <p className="mb-4 font-bold tracking-[2px] md:tracking-[3px] uppercase text-xs md:text-sm text-pink">
        Réservé à la bande
      </p>
      <h1 className="font-heading font-black text-[clamp(36px,8vw,104px)] leading-[0.95] tracking-[-2px] md:tracking-[-3px] uppercase m-0 mb-10">
        Publier une vidéo
      </h1>
      <PublishForm initialStorage={storage} />
      <div className="mt-8 max-w-[720px] flex flex-col gap-2">
        <Link href="/publier/gerer" className="text-sm font-semibold text-muted hover:text-text no-underline">
          Modifier ou supprimer une vidéo &rarr;
        </Link>
        <Link href="/publier/sons" className="text-sm font-semibold text-muted hover:text-text no-underline">
          Gérer les sons pour les carrousels &rarr;
        </Link>
      </div>
    </section>
  );
}
