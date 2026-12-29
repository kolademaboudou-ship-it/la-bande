"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { events } from "@/data/events";
import { publishVideo, requestUploadUrls } from "@/app/publier/actions";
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
  const remaining = storage.totalBytes - storage.usedBytes;
  const wouldExceed = fileSize ? fileSize > remaining : false;

  return (
    <div className="flex flex-col gap-3 p-5 md:p-6 rounded-[22px] bg-surface2/50 border border-line/50">
      <div className="flex items-center gap-2 text-sm font-bold text-text">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>
        Stockage Cloudflare R2
      </div>
      <div className="h-2.5 rounded-full bg-bg overflow-hidden">
        <div className="h-full rounded-full flex">
          <div className="bg-hl h-full transition-all" style={{ width: `${usedPercent}%` }} />
          {filePercent > 0 && (
            <div
              className={`h-full transition-all ${wouldExceed ? "bg-pink" : "bg-hl/40"}`}
              style={{ width: `${Math.min(filePercent, 100 - usedPercent)}%` }}
            />
          )}
        </div>
      </div>
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="text-muted">
          {formatSize(storage.usedBytes)} utilisé{storage.objectCount > 0 ? ` (${storage.objectCount} fichier${storage.objectCount > 1 ? "s" : ""})` : ""}
        </span>
        <span className="text-muted font-semibold">
          {formatSize(remaining)} disponible sur {formatSize(storage.totalBytes)}
        </span>
      </div>
      {fileSize !== null && (
        <div className={`text-xs font-semibold ${wouldExceed ? "text-pink" : "text-hl"}`}>
          + {formatSize(fileSize)} pour cette vidéo{wouldExceed ? " — Pas assez d'espace !" : ""}
        </div>
      )}
    </div>
  );
}

function SectionCard({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5 ${className}`}>
      {children}
    </div>
  );
}

function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0 flex items-center gap-2">
      {children}
    </h2>
  );
}

function ProgressOverlay({ status }: { status: Status }) {
  if (status.kind !== "working") return null;
  const percent = status.message.match(/(\d+)\s*%/);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm">
      <div className="flex flex-col items-center gap-5 p-8 rounded-[22px] bg-surface border border-line max-w-sm mx-4">
        <div className="w-12 h-12 rounded-full border-4 border-line border-t-hl animate-spin" />
        <p className="text-text font-semibold text-center m-0">{status.message}</p>
        {percent && (
          <div className="w-full h-2 rounded-full bg-surface2 overflow-hidden">
            <div className="h-full bg-hl rounded-full transition-all" style={{ width: `${percent[1]}%` }} />
          </div>
        )}
      </div>
    </div>
  );
}

export default function PublishForm({ initialStorage }: { initialStorage: StorageInfo | null }) {
  const router = useRouter();
  const [mode, setMode] = useState<SourceMode>("file");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [fileSize, setFileSize] = useState<number | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const dateRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (codeRef.current) codeRef.current.value = localStorage.getItem(CODE_STORAGE_KEY) ?? "";
    if (dateRef.current) dateRef.current.value = new Date().toISOString().slice(0, 10);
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
    <>
      <ProgressOverlay status={status} />
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        {initialStorage && <StorageBar storage={initialStorage} fileSize={fileSize} />}

        <div className="grid md:grid-cols-2 gap-5 items-start">
          {/* Colonne gauche */}
          <div className="flex flex-col gap-5">
            <SectionCard>
              <SectionTitle>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
                Accès
              </SectionTitle>
              <FormField label="Code de la bande" hint="Le code partagé dans le groupe WhatsApp.">
                <input ref={codeRef} name="code" type="password" required autoComplete="off" className={inputClass} />
              </FormField>
            </SectionCard>

            <SectionCard>
              <SectionTitle>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
                La vidéo
              </SectionTitle>
              <SourceField mode={mode} onModeChange={setMode} onFileChange={(f) => setFileSize(f ? f.size : null)} />
              <FormField label="Titre">
                <input name="title" required maxLength={120} placeholder="Il jure qu'il maîtrise le pas…" className={inputClass} />
              </FormField>
            </SectionCard>
          </div>

          {/* Colonne droite */}
          <div className="flex flex-col gap-5">
            <SectionCard>
              <SectionTitle>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
                Détails
              </SectionTitle>
              <FormField label="Événement">
                <select name="event" required defaultValue="" className="w-full min-h-14 px-5 py-3 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text transition-colors">
                  <option value="" disabled>Choisis…</option>
                  {events.map((e) => (
                    <option key={e.slug} value={e.slug}>{e.name}</option>
                  ))}
                </select>
              </FormField>
              <FormField label="Date">
                <input ref={dateRef} name="date" type="date" required className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text [-webkit-appearance:none]" />
              </FormField>
              <PeoplePicker />
              <FormField label="Description (optionnel)">
                <textarea
                  name="description"
                  maxLength={500}
                  rows={3}
                  placeholder="Raconte ce qui s'est passé…"
                  className="w-full px-5 py-4 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text resize-none"
                />
              </FormField>
              <div className="flex flex-col gap-3 pt-2">
                <button
                  type="submit"
                  disabled={working}
                  className="w-full min-h-14 px-8 rounded-full border-0 bg-lime text-dark font-bold text-[17px] font-body cursor-pointer disabled:opacity-60 disabled:cursor-wait transition-transform active:scale-[0.98]"
                >
                  {working ? "Patiente…" : "Publier la vidéo"}
                </button>
                {status.kind === "error" && (
                  <p className="m-0 px-2 text-sm font-semibold text-pink text-center" aria-live="polite">
                    {status.message}
                  </p>
                )}
              </div>
            </SectionCard>
          </div>
        </div>
      </form>
    </>
  );
}
