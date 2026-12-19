"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { SearchIcon } from "@/components/ui/Icons";

export default function SearchBox() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const q = searchParams.get("q") ?? "";

  function onChange(value: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set("q", value);
    else params.delete("q");
    router.replace(`/videos?${params.toString()}`, { scroll: false });
  }

  return (
    <label className="flex-[1_1_360px] max-w-[520px] flex items-center gap-3 px-5 h-14 rounded-full bg-surface border-2 border-line">
      <SearchIcon />
      <input
        aria-label="Chercher une vidéo"
        value={q}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Chercher une vidéo, un pote, une bêtise…"
        className="flex-1 min-w-0 bg-transparent border-0 outline-none text-text font-medium text-base font-body"
      />
    </label>
  );
}
