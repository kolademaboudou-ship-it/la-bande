"use server";

import { createHash, randomBytes } from "node:crypto";
import { createUploadUrl, deleteR2Object, r2Fetch } from "@/lib/r2";
import type { ActionResult } from "@/lib/publish-types";

const WRONG_CODE = "Code de la bande incorrect.";
const SOUNDS_CATALOG_KEY = "donnees/sons.json";

export type Sound = {
  id: string;
  name: string;
  path: string;
  duration: number;
};

function codeIsValid(code: string): boolean {
  const expected = process.env.PUBLISH_CODE;
  if (!expected) return false;
  const hash = (value: string) => createHash("sha256").update(value).digest();
  try {
    const { timingSafeEqual } = require("node:crypto");
    return timingSafeEqual(hash(code.trim()), hash(expected));
  } catch {
    return false;
  }
}

async function readSoundsCatalog(): Promise<Sound[]> {
  const res = await r2Fetch(SOUNDS_CATALOG_KEY, { method: "GET" });
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Lecture des sons impossible (R2 ${res.status}).`);
  const data: unknown = await res.json();
  return Array.isArray(data) ? data as Sound[] : [];
}

async function writeSoundsCatalog(sounds: Sound[]): Promise<void> {
  const res = await r2Fetch(SOUNDS_CATALOG_KEY, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(sounds, null, 2),
  });
  if (!res.ok) throw new Error(`Écriture des sons impossible (R2 ${res.status}).`);
}

export async function getSounds(code: string): Promise<ActionResult<Sound[]>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    return { ok: true, value: await readSoundsCatalog() };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Erreur." };
  }
}

const AUDIO_EXTENSIONS: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/wav": "wav",
  "audio/x-wav": "wav",
  "audio/ogg": "ogg",
  "audio/aac": "aac",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
};

const MAX_SOUND_MB = 20;

export async function requestSoundUploadUrl(
  code: string,
  file: { type: string; size: number }
): Promise<ActionResult<{ path: string; uploadUrl: string }>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  const ext = AUDIO_EXTENSIONS[file.type];
  if (!ext) return { ok: false, error: "Format non accepté. Envoie un MP3, WAV, OGG, AAC ou M4A." };
  if (file.size > MAX_SOUND_MB * 1024 * 1024) {
    return { ok: false, error: `Le son dépasse ${MAX_SOUND_MB} Mo.` };
  }
  try {
    const key = `sons/${Date.now()}-${randomBytes(4).toString("hex")}.${ext}`;
    const uploadUrl = await createUploadUrl(key, file.type);
    return { ok: true, value: { path: `/${key}`, uploadUrl } };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Erreur." };
  }
}

export async function registerSound(
  code: string,
  sound: { name: string; path: string; duration: number }
): Promise<ActionResult<Sound>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  if (!sound.name.trim()) return { ok: false, error: "Donne un nom au son." };
  try {
    const sounds = await readSoundsCatalog();
    const entry: Sound = {
      id: `${Date.now()}-${randomBytes(3).toString("hex")}`,
      name: sound.name.trim(),
      path: sound.path,
      duration: sound.duration,
    };
    sounds.push(entry);
    await writeSoundsCatalog(sounds);
    return { ok: true, value: entry };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Erreur." };
  }
}

export async function deleteSound(code: string, id: string): Promise<ActionResult<void>> {
  if (!codeIsValid(code)) return { ok: false, error: WRONG_CODE };
  try {
    const sounds = await readSoundsCatalog();
    const sound = sounds.find((s) => s.id === id);
    if (!sound) return { ok: false, error: "Son introuvable." };
    await writeSoundsCatalog(sounds.filter((s) => s.id !== id));
    if (sound.path.startsWith("/sons/")) {
      await deleteR2Object(sound.path.slice(1)).catch(() => {});
    }
    return { ok: true, value: undefined };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "Erreur." };
  }
}
