import type { Video } from "@/data/types";
import type { EventSlug } from "@/data/events";
import type { MemberSlug } from "@/data/members";
import { getMember } from "./queries";
import { events } from "@/data/events";

export function filterVideos(
  all: Video[],
  eventSlug: EventSlug | null,
  memberSlug: MemberSlug | null,
  query: string
): Video[] {
  const q = query.trim().toLowerCase();
  return all.filter((v) => {
    if (eventSlug && v.event !== eventSlug) return false;
    if (memberSlug && !v.people.includes(memberSlug)) return false;
    if (q) {
      const ev = events.find((e) => e.slug === v.event);
      const names = v.people.map((p) => getMember(p).name).join(" ");
      const hay = `${v.title} ${ev?.name ?? ""} ${names}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}
