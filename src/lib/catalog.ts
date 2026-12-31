import { site } from "@/data/site";
import { events, type EventSlug } from "@/data/events";
import { members, type MemberSlug } from "@/data/members";
import type { Video } from "@/data/types";
import { r2Fetch } from "./r2";
import { slugify, uniqueSlug } from "./slug";

export const VIDEOS_TAG = "videos";
const CATALOG_KEY = "donnees/videos.json";
const WRITE_HEADERS = { "Content-Type": "application/json" };

export function isEventSlug(value: unknown): value is EventSlug {
  return events.some((e) => e.slug === value);
}

export function isMemberSlug(value: unknown): value is MemberSlug {
  return members.some((m) => m.slug === value);
}

function optionalText(value: unknown): string | undefined {
  return typeof value === "string" && value ? value : undefined;
}

function toVideo(entry: unknown): Video | null {
  if (typeof entry !== "object" || entry === null) return null;
  const e = entry as Record<string, unknown>;
  if (typeof e.slug !== "string" || typeof e.title !== "string" || typeof e.src !== "string") return null;
  if (typeof e.date !== "string" || !isEventSlug(e.event)) return null;
  const video: Video = {
    slug: e.slug,
    title: e.title,
    src: e.src,
    event: e.event,
    date: e.date,
    people: Array.isArray(e.people) ? e.people.filter(isMemberSlug) : [],
    duration: optionalText(e.duration),
    thumbnail: optionalText(e.thumbnail),
    description: optionalText(e.description),
  };
  if (Array.isArray(e.images)) video.images = e.images.filter((p): p is string => typeof p === "string");
  if (typeof e.imageDuration === "number") video.imageDuration = e.imageDuration;
  if (typeof e.sound === "object" && e.sound !== null) {
    const s = e.sound as Record<string, unknown>;
    if (typeof s.id === "string" && typeof s.path === "string") {
      video.sound = { id: s.id, path: s.path, start: typeof s.start === "number" ? s.start : undefined, end: typeof s.end === "number" ? s.end : undefined };
    }
  }
  return video;
}

export async function fetchPublishedVideos(): Promise<Video[]> {
  try {
    const res = await fetch(`${site.mediaUrl}/${CATALOG_KEY}`, {
      cache: "force-cache",
      next: { tags: [VIDEOS_TAG], revalidate: 3600 },
    });
    if (res.status === 404) return [];
    if (!res.ok) throw new Error(`R2 a répondu ${res.status}.`);
    const entries: unknown = await res.json();
    if (!Array.isArray(entries)) return [];
    return entries.map(toVideo).filter((v): v is Video => v !== null);
  } catch (error) {
    console.error("Lecture du catalogue R2 impossible, seules les vidéos du code sont affichées.", error);
    return [];
  }
}

export async function readCatalog({ mustExist = false } = {}): Promise<unknown[]> {
  const res = await r2Fetch(CATALOG_KEY, { method: "GET" });
  if (res.status === 404 && !mustExist) return [];
  if (!res.ok) throw new Error(`Lecture du catalogue impossible (R2 a répondu ${res.status}).`);
  const entries: unknown = await res.json();
  if (!Array.isArray(entries)) throw new Error("Le catalogue des vidéos dans R2 est abîmé.");
  return entries;
}

async function writeCatalog(entries: unknown[]): Promise<void> {
  const res = await r2Fetch(CATALOG_KEY, {
    method: "PUT",
    headers: WRITE_HEADERS,
    body: JSON.stringify(entries, null, 2),
  });
  if (!res.ok) throw new Error(`Écriture du catalogue impossible (R2 a répondu ${res.status}).`);
}

export async function updateInCatalog(slug: string, updates: Partial<Omit<Video, "slug">>): Promise<void> {
  const entries = await readCatalog();
  const index = entries.findIndex((e) => (e as { slug?: unknown } | null)?.slug === slug);
  if (index === -1) throw new Error(`Vidéo « ${slug} » introuvable dans le catalogue.`);
  entries[index] = { ...(entries[index] as object), ...updates };
  await writeCatalog(entries);
}

export async function deleteFromCatalog(slug: string): Promise<Record<string, unknown>> {
  const entries = await readCatalog();
  const removed = entries.find((e) => (e as { slug?: unknown } | null)?.slug === slug);
  if (!removed) throw new Error(`Vidéo « ${slug} » introuvable.`);
  await writeCatalog(entries.filter((e) => e !== removed));
  return removed as Record<string, unknown>;
}

export async function addToCatalog(video: Omit<Video, "slug">, takenSlugs: Set<string>): Promise<string> {
  const entries = await readCatalog();
  const taken = new Set(takenSlugs);
  for (const entry of entries) {
    const s = (entry as { slug?: unknown } | null)?.slug;
    if (typeof s === "string") taken.add(s);
  }
  const slug = uniqueSlug(slugify(video.title), taken);
  await writeCatalog([...entries, { ...video, slug }]);
  return slug;
}
