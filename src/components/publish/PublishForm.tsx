"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { events } from "@/data/events";
import { getStorageUsage, publishVideo, requestUploadUrls } from "@/app/publier/actions";
import { VIDEO_EXTENSIONS, type StorageInfo } from "@/lib/publish-types";
import { readVideoDetails, uploadFile } from "@/lib/upload";
import FormField, { inputClass } from "./FormField";
import PeoplePicker from "./PeoplePicker";
import SourceField, { type SourceMode } from "./SourceField";

const CODE_STORAGE_KEY = "la-bande-code";

type Status = { kind: "idle" } | { kind: "working"; message: string } | { kind: "error"; message: string };

type UploadedVideo = { src: string; thumbnail?: string; duration?: string };

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} Ko`;
  if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
  return `${(bytes / (1024 * 1024 * 1024)).toFixed(2)} Go`;
}

function videoType(file: File): string {
  if (file.type) return file.type;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return Object.keys(VIDEO_EXTENSIONS).find((type) => VIDEO_EXTENSIONS[type] === extension) ?? "";
}

async function uploadVideo(
  code: string,
  file: File,
  onProgress: (percent: number) => void
): Promise<UploadedVideo> {
  const type = videoType(file);
  const targets = await requestUploadUrls(code, { type, size: file.size });
  if (!targets.ok) throw new Error(targets.error);

  const details = await readVideoDetails(file);
  await uploadFile(targets.value.videoUrl, file, type, onProgress);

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

function StorageBar({ storage, fileSize }: { storage: StorageInfo; fileSize: number | null }) {
  const usedPercent = (storage.usedBytes / storage.totalBytes) * 100;
  const filePercent = fileSize ? (fileSize / storage.totalBytes) * 100 : 0;
  const totalPercent = Math.min(usedPercent + filePercent, 100);
  const remaining = storage.totalBytes - storage.usedBytes;
  const wouldExceed = fileSize ? fileSize > remaining : false;

  return (
    <div className="flex flex-col gap-2 p-5 rounded-[22px] bg-surface border-2 border-line">
      <div className="flex justify-between items-baseline text-sm font-semibold">
        <span className="text-text">
          Stockage : {formatSize(storage.usedBytes)} / {formatSize(storage.totalBytes)}
        </span>
        <span className="text-muted">{storage.objectCount} fichier{storage.objectCount > 1 ? "s" : ""}</span>
      </div>
      <div className="h-3 rounded-full bg-surface2 overflow-hidden">
        <div className="h-full rounded-full flex">
          <div className="bg-hl h-full" style={{ width: `${usedPercent}%` }} />
          {filePercent > 0 && (
            <div className={`h-full ${wouldExceed ? "bg-pink" : "bg-hl/50"}`} style={{ width: `${Math.min(filePercent, 100 - usedPercent)}%` }} />
          )}
        </div>
      </div>
      <div className="flex justify-between text-xs text-muted">
        <span>Reste : {formatSize(remaining)}</span>
        {fileSize !== null && (
          <span className={wouldExceed ? "text-pink font-bold" : ""}>
            Fichier : {formatSize(fileSize)}{wouldExceed ? " — Pas assez d'espace !" : ""}
          </span>
        )}
      </div>
    </div>
  );
}

export default function PublishForm() {
  const router = useRouter();
  const [mode, setMode] = useState<SourceMode>("file");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [storage, setStorage] = useState<StorageInfo | null>(null);
  const [fileSize, setFileSize] = useState<number | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (codeRef.current) codeRef.current.value = localStorage.getItem(CODE_STORAGE_KEY) ?? "";
    if (dateRef.current) dateRef.current.value = new Date().toISOString().slice(0, 10);
    const savedCode = localStorage.getItem(CODE_STORAGE_KEY);
    if (savedCode) {
      getStorageUsage(savedCode).then((r) => { if (r.ok) setStorage(r.value); });
    }
  }, []);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const code = String(form.get("code") ?? "");

    try {
      let video: UploadedVideo;
      if (mode === "file") {
        const file = form.get("file");
        if (!(file instanceof File) || file.size === 0) throw new Error("Choisis un fichier vidéo.");
        setStatus({ kind: "working", message: "Préparation de l'envoi…" });
        video = await uploadVideo(code, file, (percent) =>
          setStatus({ kind: "working", message: `Envoi de la vidéo : ${percent} %` })
        );
      } else {
        video = { src: String(form.get("link") ?? "").trim() };
      }

      setStatus({ kind: "working", message: "Publication…" });
      const result = await publishVideo(code, {
        ...video,
        title: String(form.get("title") ?? ""),
        event: String(form.get("event") ?? ""),
        date: String(form.get("date") ?? ""),
        people: form.getAll("people").map(String),
        description: String(form.get("description") ?? ""),
      });
      if (!result.ok) throw new Error(result.error);

      localStorage.setItem(CODE_STORAGE_KEY, code);
      router.push(`/videos/${result.value}`);
    } catch (error) {
      setStatus({ kind: "error", message: error instanceof Error ? error.message : "Erreur inattendue." });
    }
  }

  const working = status.kind === "working";

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-7 max-w-[720px]">
      <FormField label="Code de la bande" hint="Le code partagé dans le groupe WhatsApp.">
        <input
          ref={codeRef}
          name="code"
          type="password"
          required
          autoComplete="off"
          className={inputClass}
          onBlur={() => {
            const code = codeRef.current?.value;
            if (code && !storage) {
              getStorageUsage(code).then((r) => { if (r.ok) setStorage(r.value); });
            }
          }}
        />
      </FormField>

      {storage && <StorageBar storage={storage} fileSize={fileSize} />}

      <SourceField mode={mode} onModeChange={setMode} onFileChange={(f) => setFileSize(f ? f.size : null)} />

      <FormField label="Titre">
        <input name="title" required maxLength={120} placeholder="Il jure qu'il maîtrise le pas…" className={inputClass} />
      </FormField>

      <div className="grid gap-7 md:grid-cols-2">
        <FormField label="Événement">
          <select name="event" required defaultValue="" className={inputClass}>
            <option value="" disabled>
              Choisis…
            </option>
            {events.map((e) => (
              <option key={e.slug} value={e.slug}>
                {e.name}
              </option>
            ))}
          </select>
        </FormField>
        <FormField label="Date">
          <input ref={dateRef} name="date" type="date" required className={`${inputClass} min-w-0 [&::-webkit-date-and-time-value]:text-left`} />
        </FormField>
      </div>

      <PeoplePicker />

      <FormField label="Description (optionnel)">
        <textarea
          name="description"
          maxLength={500}
          rows={3}
          className="w-full px-5 py-4 rounded-[22px] bg-surface border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text"
        />
      </FormField>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          disabled={working}
          className="min-h-14 px-8 rounded-full border-0 bg-lime text-dark font-bold text-[17px] font-body cursor-pointer disabled:opacity-60 disabled:cursor-wait"
        >
          {working ? "Patiente…" : "Publier la vidéo"}
        </button>
        <p aria-live="polite" className={`m-0 font-semibold ${status.kind === "error" ? "text-pink" : "text-muted"}`}>
          {status.kind !== "idle" && status.message}
        </p>
      </div>
    </form>
  );
}
