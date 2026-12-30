import { checkCode, requestUploadUrls } from "@/app/publier/actions";
import { compressVideo, needsCompression } from "./compress";
import { formatSize } from "./format-size";
import { MAX_VIDEO_MB, VIDEO_EXTENSIONS } from "./publish-types";
import { readVideoDetails, uploadFile } from "./upload";

export type SentVideo = { src: string; thumbnail?: string; duration?: string };

function videoType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return Object.keys(VIDEO_EXTENSIONS).find((type) => VIDEO_EXTENSIONS[type] === extension) ?? "";
}

async function lighten(file: File, onStep: (message: string) => void): Promise<File> {
  if (!needsCompression(file)) return file;
  onStep("Compression de la vidéo : 0 % (garde cette page ouverte)");
  const compressed = await compressVideo(file, (percent) =>
    onStep(`Compression de la vidéo : ${percent} % (garde cette page ouverte)`)
  );
  const result = compressed ?? file;
  if (result.size > MAX_VIDEO_MB * 1024 * 1024) {
    throw new Error(
      compressed
        ? `Même compressée, la vidéo fait ${formatSize(result.size)} (${MAX_VIDEO_MB} Mo maximum). Coupe-la avant de l'envoyer.`
        : `Ce navigateur n'arrive pas à compresser cette vidéo, et elle dépasse ${MAX_VIDEO_MB} Mo. Essaie avec Chrome sur un ordinateur.`
    );
  }
  return result;
}

export async function sendVideo(code: string, original: File, onStep: (message: string) => void): Promise<SentVideo> {
  onStep("Préparation de l'envoi…");
  const access = await checkCode(code);
  if (!access.ok) throw new Error(access.error);

  const file = await lighten(original, onStep);
  const type = videoType(file);
  const targets = await requestUploadUrls(code, { type, size: file.size });
  if (!targets.ok) throw new Error(targets.error);

  const details = await readVideoDetails(file);
  await uploadFile(targets.value.videoUrl, file, type, (percent) =>
    onStep(`Envoi de la vidéo (${formatSize(file.size)}) : ${percent} %`)
  );

  let thumbnail: string | undefined;
  if (details.thumbnail) {
    try {
      await uploadFile(targets.value.thumbnailUrl, details.thumbnail, "image/jpeg");
      thumbnail = targets.value.thumbnailPath;
    } catch {
      thumbnail = undefined;
    }
  }
  return { src: targets.value.videoPath, thumbnail, duration: details.duration };
}
