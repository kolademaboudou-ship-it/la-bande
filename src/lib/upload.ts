export function uploadFile(
  url: string,
  body: Blob,
  contentType: string,
  onProgress?: (percent: number) => void
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", contentType);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onProgress) onProgress(Math.round((e.loaded / e.total) * 100));
    };
    xhr.onload = () =>
      xhr.status >= 200 && xhr.status < 300
        ? resolve()
        : reject(new Error(`L'envoi a échoué (code ${xhr.status}).`));
    xhr.onerror = () => reject(new Error("L'envoi a échoué. Vérifie ta connexion."));
    xhr.send(body);
  });
}

function formatDuration(seconds: number): string {
  const total = Math.round(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h > 0 ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

export type VideoDetails = { duration?: string; thumbnail?: Blob };

export function readVideoDetails(file: File): Promise<VideoDetails> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const video = document.createElement("video");
    let duration: string | undefined;
    const done = (thumbnail?: Blob) => {
      URL.revokeObjectURL(url);
      resolve({ duration, thumbnail });
    };

    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.onerror = () => done();
    video.onloadedmetadata = () => {
      if (Number.isFinite(video.duration)) duration = formatDuration(video.duration);
      video.currentTime = Math.min(1, video.duration / 2 || 0);
    };
    video.onseeked = () => {
      const canvas = document.createElement("canvas");
      const scale = Math.min(1, 720 / Math.max(video.videoWidth, video.videoHeight, 1));
      canvas.width = Math.round(video.videoWidth * scale);
      canvas.height = Math.round(video.videoHeight * scale);
      const context = canvas.getContext("2d");
      if (!context || canvas.width === 0) return done();
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      canvas.toBlob((blob) => done(blob ?? undefined), "image/jpeg", 0.8);
    };
    video.src = url;
  });
}
