import { members } from "@/data/members";

export default function PeoplePicker({ defaultSelected = [] }: { defaultSelected?: string[] } = {}) {
  return (
    <fieldset className="flex flex-col gap-2 border-0 p-0 m-0">
      <legend className="mb-2 text-[13px] font-bold tracking-[1px] uppercase text-faint">
        Dans la vidéo
      </legend>
      <div className="flex flex-wrap gap-[10px]">
        {members.map((m) => (
          <label key={m.slug} className="cursor-pointer">
            <input type="checkbox" name="people" value={m.slug} defaultChecked={defaultSelected.includes(m.slug)} className="peer sr-only" />
            <span className="inline-flex items-center gap-2 min-h-[44px] pl-[6px] pr-4 rounded-full border-2 border-line font-semibold text-[15px] peer-checked:bg-text peer-checked:text-bg peer-checked:border-text peer-focus-visible:outline-2">
              <span className="w-[30px] h-[30px] rounded-full flex-none" style={{ background: m.color }} />
              {m.name}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
