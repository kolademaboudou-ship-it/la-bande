import { events } from "@/data/events";

export default function Ticker() {
  const names = events.map((e) => e.name);
  const items = [...names, ...names];

  return (
    <div className="bg-lime text-dark py-3 md:py-[18px] -rotate-[2deg] md:-rotate-[1.5deg] -mx-5 md:-mx-10 overflow-hidden">
      <div className="animate-ticker flex gap-8 md:gap-12 w-max font-heading font-black text-lg md:text-[28px] uppercase whitespace-nowrap">
        {items.map((name, i) => (
          <span key={i}>{name} ✶</span>
        ))}
      </div>
    </div>
  );
}
