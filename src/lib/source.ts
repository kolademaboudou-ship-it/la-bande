import { site } from "@/data/site";

export type VideoSource =
  | { type: "youtube"; id: string }
  | { type: "tiktok"; id: string }
  | { type: "local"; path: string }
  | { type: "carrousel" };

export function mediaUrl(path: string): string {
  const isHostedFile = path.startsWith("/videos/") || path.startsWith("/miniatures/") || path.startsWith("/images/");
  return isHostedFile ? `${site.mediaUrl}${path}` : path;
}

export function parseSource(src: string): VideoSource {
  if (src === "carrousel") return { type: "carrousel" };

  if (src.startsWith("/videos/")) {
    return { type: "local", path: mediaUrl(src) };
  }

  const ytPatterns = [
    /youtube\.com\/watch\?v=([^&]+)/,
    /youtu\.be\/([^?]+)/,
    /youtube\.com\/shorts\/([^?]+)/,
    /youtube\.com\/embed\/([^?]+)/,
  ];
  for (const p of ytPatterns) {
    const m = src.match(p);
    if (m) return { type: "youtube", id: m[1] };
  }

  const ttMatch = src.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/);
  if (ttMatch) return { type: "tiktok", id: ttMatch[1] };

  if (/vm\.tiktok\.com/.test(src)) {
    throw new Error(
      `Lien court TikTok non supporté : "${src}". Utilise le lien complet (tiktok.com/@compte/video/ID).`
    );
  }

  throw new Error(`Source de vidéo non reconnue : "${src}"`);
}

export function sourceLabel(type: VideoSource["type"]): string {
  switch (type) {
    case "youtube": return "YouTube";
    case "tiktok": return "TikTok";
    case "local": return "Vidéo";
    case "carrousel": return "Carrousel";
  }
}

export function thumbnailUrl(src: VideoSource, custom?: string): string | null {
  if (custom) return mediaUrl(custom);
  if (src.type === "youtube") return `https://i.ytimg.com/vi/${src.id}/hqdefault.jpg`;
  return null;
}

export function embedUrl(src: VideoSource): string {
  if (src.type === "youtube") return `https://www.youtube-nocookie.com/embed/${src.id}`;
  if (src.type === "tiktok") return `https://www.tiktok.com/player/v1/${src.id}`;
  if (src.type === "carrousel") return "";
  return src.path;
}

export function externalUrl(src: string, source: VideoSource): string | null {
  if (source.type === "local" || source.type === "carrousel") return null;
  return src;
}
