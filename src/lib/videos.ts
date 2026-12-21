import { videos as staticVideos } from "@/data/videos";
import type { EventSlug } from "@/data/events";
import type { Video } from "@/data/types";
import { fetchPublishedVideos } from "./catalog";

export async function getAllVideos(): Promise<Video[]> {
  const published = await fetchPublishedVideos();
  return [...staticVideos, ...published].sort((a, b) => b.date.localeCompare(a.date));
}

export async function getVideo(slug: string): Promise<Video | undefined> {
  return (await getAllVideos()).find((v) => v.slug === slug);
}

export async function videoCounts(): Promise<Map<EventSlug, number>> {
  const counts = new Map<EventSlug, number>();
  for (const v of await getAllVideos()) counts.set(v.event, (counts.get(v.event) ?? 0) + 1);
  return counts;
}

export async function featuredVideo(): Promise<Video | undefined> {
  return (await getAllVideos()).find((v) => v.featured);
}

export async function latestVideos(count: number): Promise<Video[]> {
  return (await getAllVideos()).slice(0, count);
}

export async function relatedVideos(current: Video, count: number): Promise<Video[]> {
  const others = (await getAllVideos()).filter((v) => v.slug !== current.slug);
  const sameEvent = others.filter((v) => v.event === current.event);
  const rest = others.filter((v) => v.event !== current.event);
  return [...sameEvent, ...rest].slice(0, count);
}
