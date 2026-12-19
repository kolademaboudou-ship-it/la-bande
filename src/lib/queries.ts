import { videos } from "@/data/videos";
import { events, type EventSlug } from "@/data/events";
import { members, type MemberSlug } from "@/data/members";
import type { Video } from "@/data/types";

export function getVideo(slug: string): Video | undefined {
  return videos.find((v) => v.slug === slug);
}

export function getEvent(slug: EventSlug) {
  return events.find((e) => e.slug === slug)!;
}

export function getMember(slug: MemberSlug) {
  return members.find((m) => m.slug === slug)!;
}

export function videosByEvent(eventSlug: EventSlug): Video[] {
  return videos.filter((v) => v.event === eventSlug);
}

export function videoCount(eventSlug: EventSlug): number {
  return videos.filter((v) => v.event === eventSlug).length;
}

export function featuredVideo(): Video | undefined {
  return videos.find((v) => v.featured);
}

export function latestVideos(count: number): Video[] {
  return videos.slice(0, count);
}

export function relatedVideos(current: Video, count: number): Video[] {
  const sameEvent = videos.filter(
    (v) => v.event === current.event && v.slug !== current.slug
  );
  const others = videos.filter(
    (v) => v.event !== current.event && v.slug !== current.slug
  );
  return [...sameEvent, ...others].slice(0, count);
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
