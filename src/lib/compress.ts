import { COMPRESS_ABOVE_MB } from "./publish-types";

const MAX_LONG_SIDE = 1280;
const MAX_FRAME_RATE = 30;
const VIDEO_BITRATE = 2_500_000;

export function needsCompression(file: File): boolean {
  return file.size > COMPRESS_ABOVE_MB * 1024 * 1024;
}

/** L'encodeur H.264 n'accepte que des dimensions paires. */
function fitInside(width: number, height: number): { width: number; height: number } {
  const scale = Math.min(1, MAX_LONG_SIDE / Math.max(width, height));
  const even = (value: number) => Math.max(2, Math.round((value * scale) / 2) * 2);
  return { width: even(width), height: even(height) };
}

/** Renvoie un MP4 plus léger, ou `null` si ce navigateur ne sait pas compresser cette vidéo. */
export async function compressVideo(file: File, onProgress: (percent: number) => void): Promise<File | null> {
  if (typeof VideoEncoder === "undefined") return null;

  const { ALL_FORMATS, BlobSource, BufferTarget, Conversion, Input, Mp4OutputFormat, Output, Quality } =
    await import("mediabunny");
  const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });

  try {
    const videoTrack = await input.getPrimaryVideoTrack();
    if (!videoTrack) return null;
    const audioTrack = await input.getPrimaryAudioTrack();
    const size = fitInside(await videoTrack.getDisplayWidth(), await videoTrack.getDisplayHeight());
    const { averagePacketRate } = await videoTrack.computePacketStats(120);

    const target = new BufferTarget();
    const conversion = await Conversion.init({
      input,
      output: new Output({ format: new Mp4OutputFormat({ fastStart: "in-memory" }), target }),
      tracks: "primary",
      video: {
        ...size,
        fit: "contain",
        codec: "avc",
        quality: new Quality({ bitrate: VIDEO_BITRATE }),
        frameRate: averagePacketRate > MAX_FRAME_RATE + 1 ? MAX_FRAME_RATE : undefined,
      },
      // Les téléphones inscrivent la position GPS dans le fichier : on ne la publie pas.
      tags: {},
      showWarnings: false,
    });

    const keepsEverything = [videoTrack, audioTrack].every((t) => !t || conversion.utilizedTracks.includes(t));
    if (!conversion.isValid || !keepsEverything) return null;

    conversion.onProgress = (progress) => onProgress(Math.round(progress * 100));
    await conversion.execute();
    if (!target.buffer || target.buffer.byteLength >= file.size) return null;
    return new File([target.buffer], file.name.replace(/\.\w+$/, "") + ".mp4", { type: "video/mp4" });
  } catch (error) {
    console.error("Compression impossible, la vidéo d'origine est utilisée.", error);
    return null;
  } finally {
    input.dispose();
  }
}
