"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { events } from "@/data/events";
import { members } from "@/data/members";
import type { EventSlug } from "@/data/events";
import type { MemberSlug } from "@/data/members";

export default function FilterBar() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const activeEvent = (searchParams.get("evenement") as EventSlug) || null;
  const activeMember = (searchParams.get("avec") as MemberSlug) || null;

  function setParam(key: string, value: string | null) {
    const params = new URLSearchParams(searchParams.toString());
    if (value) params.set(key, value);
    else params.delete(key);
    router.replace(`/videos?${params.toString()}`, { scroll: false });
  }

  const evEvents = events.filter((e) => e.kind === "evenement");
  const evEntreNous = events.filter((e) => e.kind === "entre-nous");

  return (
    <section className="max-w-[1280px] mx-auto px-5 md:px-8 py-2 flex flex-col gap-3">
      {/* Événements row */}
      <div className="flex gap-[10px] items-center overflow-x-auto hide-scrollbar">
        <span className="hidden md:block w-[110px] flex-none text-faint text-[13px] font-bold uppercase tracking-[1px]">
          Événements
        </span>
        <FilterChip
          label="Tout"
          active={!activeEvent}
          color="#C6FF3D"
          onClick={() => setParam("evenement", null)}
        />
        {evEvents.map((e) => (
          <FilterChip
            key={e.slug}
            label={e.name}
            active={activeEvent === e.slug}
            color={e.color}
            onClick={() => setParam("evenement", activeEvent === e.slug ? null : e.slug)}
          />
        ))}
      </div>

      {/* Entre nous row */}
      <div className="flex gap-[10px] items-center overflow-x-auto hide-scrollbar">
        <span className="hidden md:block w-[110px] flex-none text-faint text-[13px] font-bold uppercase tracking-[1px]">
          Entre nous
        </span>
        {evEntreNous.map((e) => (
          <FilterChip
            key={e.slug}
            label={e.name}
            active={activeEvent === e.slug}
            color={e.color}
            onClick={() => setParam("evenement", activeEvent === e.slug ? null : e.slug)}
          />
        ))}
      </div>

      {/* People row */}
      <div className="flex gap-[10px] items-center overflow-x-auto hide-scrollbar">
        <span className="hidden md:block w-[110px] flex-none text-faint text-[13px] font-bold uppercase tracking-[1px]">
          Avec
        </span>
        {members.map((m) => (
          <button
            key={m.slug}
            onClick={() => setParam("avec", activeMember === m.slug ? null : m.slug)}
            className="flex-none min-h-[44px] pl-[6px] pr-4 rounded-full font-semibold text-[15px] cursor-pointer inline-flex items-center gap-2 border-2 transition-colors"
            style={
              activeMember === m.slug
                ? { background: "var(--text)", color: "var(--bg)", borderColor: "var(--text)" }
                : { background: "transparent", color: "var(--text)", borderColor: "var(--line)" }
            }
          >
            <span
              className="w-[30px] h-[30px] rounded-full flex-none"
              style={{ background: m.color }}
            />
            {m.name}
          </button>
        ))}
      </div>
    </section>
  );
}

function FilterChip({
  label,
  active,
  color,
  onClick,
}: {
  label: string;
  active: boolean;
  color: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex-none min-h-[44px] px-[18px] rounded-full font-semibold text-[15px] cursor-pointer border-2 whitespace-nowrap"
      style={
        active
          ? { background: color, color: "#0E0B14", borderColor: color }
          : { background: "transparent", color: "var(--text)", borderColor: "var(--line)" }
      }
    >
      {label}
    </button>
  );
}
