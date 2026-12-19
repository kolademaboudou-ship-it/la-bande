"use client";

import { useRouter } from "next/navigation";

export default function EmptyState() {
  const router = useRouter();

  return (
    <div className="py-20 px-6 text-center rounded-[28px] border-2 border-dashed border-line">
      <div className="font-heading font-black text-[32px]">Rien trouvé.</div>
      <p className="mt-3 mb-6 text-muted text-[17px]">
        Même nous, on n&apos;a pas encore fait ça. Pour l&apos;instant.
      </p>
      <button
        onClick={() => router.replace("/videos")}
        className="min-h-12 px-6 rounded-full border-0 bg-lime text-dark font-bold text-base font-body cursor-pointer"
      >
        Tout réafficher
      </button>
    </div>
  );
}
