import { site } from "@/data/site";
import { events, type EventSlug } from "@/data/events";
import { members, type MemberSlug } from "@/data/members";
import type { Video } from "@/data/types";
import { r2Fetch } from "./r2";
import { slugify, uniqueSlug } from "./slug";

export const VIDEOS_TAG = "videos";
const CATALOG_KEY = "donnees/videos.json";
const MAX_WRITE_ATTEMPTS = 3;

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
  return {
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

async function readCatalogForWrite(): Promise<{ entries: unknown[]; etag: string | null }> {
  const res = await r2Fetch(CATALOG_KEY, { method: "GET" });
  if (res.status === 404) return { entries: [], etag: null };
  if (!res.ok) throw new Error(`Lecture du catalogue impossible (R2 a répondu ${res.status}).`);
  const entries: unknown = await res.json();
  if (!Array.isArray(entries)) throw new Error("Le catalogue des vidéos dans R2 est abîmé.");
  return { entries, etag: res.headers.get("ETag") };
}

export async function updateInCatalog(slug: string, updates: Partial<Omit<Video, "slug">>): Promise<void> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const { entries, etag } = await readCatalogForWrite();
    const index = entries.findIndex((e) => (e as { slug?: unknown } | null)?.slug === slug);
    if (index === -1) throw new Error(`Vidéo « ${slug} » introuvable dans le catalogue.`);
    entries[index] = { ...(entries[index] as object), ...updates };

    const res = await r2Fetch(CATALOG_KEY, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(etag ? { "If-Match": etag } : {}),
      },
      body: JSON.stringify(entries, null, 2),
    });
    if (res.ok) return;
    if (res.status !== 412) throw new Error(`Mise à jour impossible (R2 a répondu ${res.status}).`);
  }
  throw new Error("Conflit d'écriture. Réessaie.");
}

export async function deleteFromCatalog(slug: string): Promise<Record<string, unknown>> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const { entries, etag } = await readCatalogForWrite();
    const removed = entries.find((e) => (e as { slug?: unknown } | null)?.slug === slug);
    if (!removed) throw new Error(`Vidéo « ${slug} » introuvable.`);
    const filtered = entries.filter((e) => e !== removed);

    const res = await r2Fetch(CATALOG_KEY, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(etag ? { "If-Match": etag } : {}),
      },
      body: JSON.stringify(filtered, null, 2),
    });
    if (res.ok) return removed as Record<string, unknown>;
    if (res.status !== 412) throw new Error(`Suppression impossible (R2 a répondu ${res.status}).`);
  }
  throw new Error("Conflit d'écriture. Réessaie.");
}

export async function addToCatalog(video: Omit<Video, "slug">, takenSlugs: Set<string>): Promise<string> {
  for (let attempt = 0; attempt < MAX_WRITE_ATTEMPTS; attempt++) {
    const { entries, etag } = await readCatalogForWrite();
    const taken = new Set(takenSlugs);
    for (const entry of entries) {
      const slug = (entry as { slug?: unknown } | null)?.slug;
      if (typeof slug === "string") taken.add(slug);
    }
    const slug = uniqueSlug(slugify(video.title), taken);

    const res = await r2Fetch(CATALOG_KEY, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...(etag ? { "If-Match": etag } : { "If-None-Match": "*" }),
      },
      body: JSON.stringify([...entries, { ...video, slug }], null, 2),
    });
    if (res.ok) return slug;
    if (res.status !== 412) throw new Error(`Enregistrement impossible (R2 a répondu ${res.status}).`);
  }
  throw new Error("Plusieurs vidéos sont publiées en même temps. Réessaie dans un instant.");
}
