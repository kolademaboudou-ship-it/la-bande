export type ActionResult<T> = { ok: true; value: T } | { ok: false; error: string };

export type UploadTargets = {
  videoUrl: string;
  videoPath: string;
  thumbnailUrl: string;
  thumbnailPath: string;
};

export type PublicationDetails = {
  title: string;
  event: string;
  date: string;
  people: string[];
  description?: string;
};

export type PublishInput = PublicationDetails & {
  src: string;
  duration?: string;
  thumbnail?: string;
  images?: string[];
  sound?: { id: string; path: string; start?: number; end?: number };
  imageDuration?: number;
};

export type UnusedFile = { key: string; size: number; lastModified: string };

export const VIDEO_EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "video/quicktime": "mov",
  "video/webm": "webm",
};

export const MAX_VIDEO_MB = 200;
export const COMPRESS_ABOVE_MB = 15;

export type StorageInfo = {
  usedBytes: number;
  totalBytes: number;
  objectCount: number;
};
