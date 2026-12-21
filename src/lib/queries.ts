import { events, type EventSlug } from "@/data/events";
import { members, type MemberSlug } from "@/data/members";

export function getEvent(slug: EventSlug) {
  return events.find((e) => e.slug === slug)!;
}

export function getMember(slug: MemberSlug) {
  return members.find((m) => m.slug === slug)!;
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDateShort(dateStr: string): string {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" }).replace(".", "");
}

export function peopleLabel(people: MemberSlug[]): string {
  if (people.length >= 5) return "toute la bande";
  return people.map((s) => getMember(s).name).join(", ");
}
