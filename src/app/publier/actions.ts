"use server";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { updateTag } from "next/cache";
import type { Video } from "@/data/types";
import { addToCatalog, updateInCatalog, deleteFromCatalog, fetchPublishedVideos, isEventSlug, isMemberSlug, VIDEOS_TAG } from "@/lib/catalog";
import { createUploadUrl, getBucketUsage, deleteR2Object } from "@/lib/r2";
import { getAllVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { parseSource } from "@/lib/source";
import {
  MAX_VIDEO_MB,
  VIDEO_EXTENSIONS,
  type ActionResult,
  type PublishInput,
  type UploadTargets,
  type StorageInfo,
} from "@/lib/publish-types";

const WRONG_CODE = "Code de la bande incorrect.";

function codeIsValid(code: string): boolean {
  const expected = process.env.PUBLISH_CODE;
  if (!expected) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  return timingSafeEqual(hash(code.trim()), hash(expected));
}

function failure(error: unknown): { ok: false; error: string } {
  return { ok: false, error: error instanceof Error ? error.message : "Erreur inattendue." };
}

export async function checkCode(code: string): Promise<ActionResult<void>> {
  return codeIsValid(code) ? { ok: true, value: undefined } : { ok: false, error: WRONG_CODE };
}

export async function requestUploadUrls(
  code: string,
  file: { type: string; size: number }
): Promise<ActionResult<UploadTargets>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const extension = VIDEO_EXTENSIONS[file.type];
  if (!extension) return { ok: false, error: "Format non accepté : envoie un fichier MP4, MOV ou WebM." };
  if (file.size > MAX_VIDEO_MB * 1024 * 1024) {
    return { ok: false, error: `La vidéo dépasse ${MAX_VIDEO_MB} Mo. Compresse-la avant de l'envoyer.` };
  }
  try {
    const base = `${new Date().toISOString().slice(0, 10)}-${randomBytes(4).toString("hex")}`;
    const videoPath = `/videos/${base}.${extension}`;
    const thumbnailPath = `/miniatures/${base}.jpg`;
    return {
      ok: true,
      value: {
        videoPath,
        thumbnailPath,
        videoUrl: await createUploadUrl(videoPath.slice(1), file.type),
        thumbnailUrl: await createUploadUrl(thumbnailPath.slice(1), "image/jpeg"),
      },
    };
  } catch (error) {
    return failure(error);
  }
}

function validate(input: PublishInput): Omit<Video, "slug"> | string {
  const title = input.title.trim();
  if (!title || title.length > 120) return "Le titre doit faire entre 1 et 120 caractères.";
  if (!isEventSlug(input.event)) return "Choisis un événement de la liste.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date))) {
    return "La date n'est pas valide.";
  }
  const people = [...new Set(input.people)];
  if (!people.every(isMemberSlug)) return "Un des membres choisis n'existe pas.";

  const isUploadedFile = /^\/videos\/[\w-]+\.(mp4|mov|webm)$/.test(input.src);
  if (!isUploadedFile) {
    try {
      if (parseSource(input.src).type === "local") return "Ce fichier vidéo n'a pas été envoyé par le site.";
    } catch (error) {
      return error instanceof Error ? error.message : "Lien non reconnu.";
    }
  }
  if (input.thumbnail && !/^\/miniatures\/[\w-]+\.jpg$/.test(input.thumbnail)) return "Miniature invalide.";
  if (input.duration && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(input.duration)) return "Durée invalide.";
  const description = input.description?.trim();
  if (description && description.length > 500) return "La description dépasse 500 caractères.";

  return {
    title,
    src: input.src.trim(),
    event: input.event,
    date: input.date,
    people,
    duration: input.duration || undefined,
    thumbnail: input.thumbnail || undefined,
    description: description || undefined,
  };
}

const FREE_TIER_BYTES = 10 * 1024 * 1024 * 1024;

export async function getStorageUsage(): Promise<StorageInfo | null> {
  try {
    const usage = await getBucketUsage();
    return { usedBytes: usage.usedBytes, totalBytes: FREE_TIER_BYTES, objectCount: usage.objectCount };
  } catch {
    return null;
  }
}

export async function getPublishedVideos(code: string): Promise<ActionResult<Video[]>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    const videos = await fetchPublishedVideos();
    return { ok: true, value: videos };
  } catch (error) {
    return failure(error);
  }
}

export async function updateVideo(
  code: string,
  slug: string,
  updates: Partial<Omit<Video, "slug">>
): Promise<ActionResult<void>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    await updateInCatalog(slug, updates);
    updateTag(VIDEOS_TAG);
    return { ok: true, value: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteVideo(code: string, slug: string): Promise<ActionResult<void>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    const entry = await deleteFromCatalog(slug);
    const src = typeof entry.src === "string" ? entry.src : "";
    const thumb = typeof entry.thumbnail === "string" ? entry.thumbnail : "";
    const deletes: Promise<void>[] = [];
    if (src.startsWith("/videos/")) deletes.push(deleteR2Object(src.slice(1)));
    if (thumb.startsWith("/miniatures/")) deletes.push(deleteR2Object(thumb.slice(1)));
    await Promise.allSettled(deletes);
    updateTag(VIDEOS_TAG);
    return { ok: true, value: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function publishVideo(code: string, input: PublishInput): Promise<ActionResult<string>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const video = validate(input);
  if (typeof video === "string") return { ok: false, error: video };

  try {
    const [videos, views] = await Promise.all([getAllVideos(), getViewCounts()]);
    // Une adresse déjà vue n'est pas réutilisée : la nouvelle vidéo hériterait des vues de l'ancienne.
    const takenSlugs = new Set([...videos.map((v) => v.slug), ...Object.keys(views?.videos ?? {})]);
    const slug = await addToCatalog(video, takenSlugs);
    updateTag(VIDEOS_TAG);
    return { ok: true, value: slug };
  } catch (error) {
    return failure(error);
  }
}
