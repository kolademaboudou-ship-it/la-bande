export type ActionResult<T> = { ok: true; value: T } | { ok: false; error: string };

export type UploadTargets = {
  videoUrl: string;
  videoPath: string;
  thumbnailUrl: string;
  thumbnailPath: string;
};

export type PublishInput = {
  title: string;
  src: string;
  event: string;
  date: string;
  people: string[];
  duration?: string;
  thumbnail?: string;
  description?: string;
};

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
