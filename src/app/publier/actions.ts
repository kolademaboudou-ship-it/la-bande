"use server";

import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { updateTag } from "next/cache";
import type { Video } from "@/data/types";
import { addToCatalog, updateInCatalog, deleteFromCatalog, fetchPublishedVideos, VIDEOS_TAG } from "@/lib/catalog";
import { createUploadUrl, getBucketUsage, deleteR2Object } from "@/lib/r2";
import { getAllVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";
import { deleteUnusedFiles, discardUpload, findUnusedFiles } from "@/lib/unused-files";
import { validateDetails, validatePublication } from "@/lib/validate-publication";
import {
  MAX_VIDEO_MB,
  VIDEO_EXTENSIONS,
  type ActionResult,
  type PublicationDetails,
  type PublishInput,
  type UploadTargets,
  type StorageInfo,
  type UnusedFile,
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

export async function checkPublication(code: string, details: PublicationDetails): Promise<ActionResult<void>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const checked = validateDetails(details);
  return typeof checked === "string" ? { ok: false, error: checked } : { ok: true, value: undefined };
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

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};
const MAX_IMAGE_MB = 10;

export async function requestImageUploadUrl(
  code: string,
  file: { type: string; size: number }
): Promise<ActionResult<{ path: string; uploadUrl: string }>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const ext = IMAGE_EXTENSIONS[file.type];
  if (!ext) return { ok: false, error: "Format non accepté : envoie un JPG, PNG ou WebP." };
  if (file.size > MAX_IMAGE_MB * 1024 * 1024) return { ok: false, error: `L'image dépasse ${MAX_IMAGE_MB} Mo.` };
  try {
    const key = `images/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
    const uploadUrl = await createUploadUrl(key, file.type);
    return { ok: true, value: { path: `/${key}`, uploadUrl } };
  } catch (error) {
    return failure(error);
  }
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
    const images = Array.isArray(entry.images) ? entry.images : [];
    for (const img of images) {
      if (typeof img === "string" && img.startsWith("/images/")) {
        deletes.push(deleteR2Object(img.slice(1)));
      }
    }
    await Promise.allSettled(deletes);
    updateTag(VIDEOS_TAG);
    return { ok: true, value: undefined };
  } catch (error) {
    return failure(error);
  }
}

export async function publishVideo(code: string, input: PublishInput): Promise<ActionResult<string>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const video = validatePublication(input);
  if (typeof video === "string") {
    await discardUpload([input.src, input.thumbnail]);
    return { ok: false, error: video };
  }

  try {
    const [videos, views] = await Promise.all([getAllVideos(), getViewCounts()]);
    // Une adresse déjà vue n'est pas réutilisée : la nouvelle vidéo hériterait des vues de l'ancienne.
    const takenSlugs = new Set([...videos.map((v) => v.slug), ...Object.keys(views?.videos ?? {})]);
    const slug = await addToCatalog(video, takenSlugs);
    updateTag(VIDEOS_TAG);
    return { ok: true, value: slug };
  } catch (error) {
    await discardUpload([video.src, video.thumbnail]);
    return failure(error);
  }
}

export async function getUnusedFiles(code: string): Promise<ActionResult<UnusedFile[]>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    return { ok: true, value: await findUnusedFiles() };
  } catch (error) {
    return failure(error);
  }
}

export async function deleteUnused(code: string, keys: string[]): Promise<ActionResult<string[]>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    return { ok: true, value: await deleteUnusedFiles(keys) };
  } catch (error) {
    return failure(error);
  }
}
