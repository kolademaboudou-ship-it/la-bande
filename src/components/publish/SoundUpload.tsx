"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { formatSize } from "@/lib/format-size";
import type { StorageInfo } from "@/lib/publish-types";
import StorageBar from "./StorageBar";
import {
  getSounds,
  requestSoundUploadUrl,
  registerSound,
  deleteSound,
  type Sound,
} from "@/app/publier/sons/actions";
import FormField, { inputClass } from "./FormField";
import ConfirmModal from "./ConfirmModal";

const CODE_KEY = "la-bande-code";
const WARN_SIZE = 5 * 1024 * 1024;

export default function SoundUpload({ initialStorage }: { initialStorage: StorageInfo | null }) {
  const [code, setCode] = useState("");
  const [authed, setAuthed] = useState(false);
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const [batchProgress, setBatchProgress] = useState("");
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const batchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(CODE_KEY) ?? "";
    if (saved) {
      setCode(saved);
      loadSounds(saved);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadSounds(c: string) {
    const res = await getSounds(c);
    if (res.ok) {
      setSounds(res.value);
      setAuthed(true);
      setError("");
    } else {
      setError(res.error);
    }
  }

  async function uploadOne(file: File, name: string): Promise<Sound> {
    const urlRes = await requestSoundUploadUrl(code, { type: file.type, size: file.size });
    if (!urlRes.ok) throw new Error(urlRes.error);

    const upload = await fetch(urlRes.value.uploadUrl, {
      method: "PUT",
      headers: { "Content-Type": file.type },
      body: file,
    });
    if (!upload.ok) throw new Error("Upload échoué.");

    const duration = await getAudioDuration(file);
    const reg = await registerSound(code, { name, path: urlRes.value.path, duration });
    if (!reg.ok) throw new Error(reg.error);
    return reg.value;
  }

  async function handleSingleUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    const name = nameRef.current?.value?.trim();
    if (!file || !name) return;

    setWorking(true);
    setError("");
    try {
      localStorage.setItem(CODE_KEY, code);
      const sound = await uploadOne(file, name);
      setSounds((prev) => [...prev, sound]);
      if (nameRef.current) nameRef.current.value = "";
      if (fileRef.current) fileRef.current.value = "";
      setSelectedSize(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erreur.");
    } finally {
      setWorking(false);
    }
  }

  async function handleBatchUpload() {
    const files = batchRef.current?.files;
    if (!files || files.length === 0) return;

    setWorking(true);
    setError("");
    setBatchProgress("");
    localStorage.setItem(CODE_KEY, code);

    const added: Sound[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const name = file.name.replace(/\.[^.]+$/, "");
      setBatchProgress(`${i + 1}/${files.length} — ${name}`);
      try {
        added.push(await uploadOne(file, name));
      } catch (err) {
        errors.push(`${name}: ${err instanceof Error ? err.message : "Erreur"}`);
      }
    }

    setSounds((prev) => [...prev, ...added]);
    if (batchRef.current) batchRef.current.value = "";
    setBatchProgress("");

    if (errors.length > 0) {
      setError(`${added.length} envoyé${added.length > 1 ? "s" : ""}, ${errors.length} erreur${errors.length > 1 ? "s" : ""} :\n${errors.join("\n")}`);
    }
    setWorking(false);
  }

  async function handleDelete() {
    if (!deleteId) return;
    setWorking(true);
    const res = await deleteSound(code, deleteId);
    if (res.ok) {
      setSounds((prev) => prev.filter((s) => s.id !== deleteId));
      if (playingId === deleteId) stopPlayback();
    } else {
      setError(res.error);
    }
    setDeleteId(null);
    setWorking(false);
  }

  function togglePlay(sound: Sound) {
    if (playingId === sound.id) { stopPlayback(); return; }
    stopPlayback();
    const audio = new Audio(`${site.mediaUrl}${sound.path}`);
    audio.play();
    audio.onended = () => setPlayingId(null);
    audioRef.current = audio;
    setPlayingId(sound.id);
  }

  function stopPlayback() {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlayingId(null);
  }

  function formatDuration(s: number) {
    const m = Math.floor(s / 60);
    const sec = Math.round(s % 60);
    return `${m}:${String(sec).padStart(2, "0")}`;
  }

  return (
    <div className="flex flex-col gap-8">
      {initialStorage && <StorageBar storage={initialStorage} />}

      <div className="grid md:grid-cols-2 gap-6 items-start">
      {/* Single upload */}
      <form onSubmit={handleSingleUpload} className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
        <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
          Envoyer un son
        </h2>
        <FormField label="Code de la bande">
          <input value={code} onChange={(e) => setCode(e.target.value)} type="password" required autoComplete="off" className={inputClass} />
        </FormField>
        <FormField label="Fichier audio" hint="MP3, WAV, OGG, AAC ou M4A — 20 Mo max.">
          <input ref={fileRef} type="file" required accept="audio/*" onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) {
              setSelectedSize(f.size);
              if (nameRef.current && !nameRef.current.value) {
                nameRef.current.value = f.name.replace(/\.[^.]+$/, "");
              }
            } else {
              setSelectedSize(null);
            }
          }} className="text-sm text-muted file:mr-3 file:px-4 file:py-2 file:rounded-full file:border-0 file:bg-surface2 file:text-text file:font-semibold file:cursor-pointer" />
        </FormField>
        {selectedSize !== null && selectedSize > WARN_SIZE && (
          <div className="text-xs text-pink font-semibold p-3 rounded-xl bg-pink/10">
            Ce fichier fait {formatSize(selectedSize)}. Pour le compresser avant envoi :
            <code className="mt-1 block text-[11px] bg-bg px-3 py-2 rounded-lg break-all">
              ffmpeg -i entree.mp3 -b:a 96k -ac 1 sortie.mp3
            </code>
          </div>
        )}
        <FormField label="Nom du son">
          <input ref={nameRef} required maxLength={80} placeholder="Chill beat lofi…" className={inputClass} />
        </FormField>
        <button
          type="submit"
          disabled={working}
          className="self-start min-h-12 px-8 rounded-full border-0 bg-lime text-dark font-bold text-base cursor-pointer disabled:opacity-60"
        >
          {working && !batchProgress ? "Envoi…" : "Envoyer un son"}
        </button>
      </form>

      {/* Batch upload */}
      <div className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
        <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0 flex items-center gap-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
          Envoi groupé
        </h2>
        <p className="text-sm text-muted m-0">
          Sélectionne plusieurs fichiers. Le nom de chaque fichier sera utilisé comme nom du son.
        </p>
        <input ref={batchRef} type="file" accept="audio/*" multiple className="text-sm text-muted file:mr-3 file:px-4 file:py-2 file:rounded-full file:border-0 file:bg-surface2 file:text-text file:font-semibold file:cursor-pointer" />
        {batchProgress && (
          <p className="text-sm text-hl font-semibold m-0">{batchProgress}</p>
        )}
        <button
          type="button"
          onClick={handleBatchUpload}
          disabled={working}
          className="self-start min-h-12 px-8 rounded-full border-0 bg-surface2 text-text font-bold text-base cursor-pointer disabled:opacity-60 hover:bg-line transition-colors"
        >
          {working && batchProgress ? "Envoi en cours…" : "Envoyer tous les sons"}
        </button>
      </div>
      </div>

      {error && <p className="text-pink text-sm font-semibold m-0 whitespace-pre-line">{error}</p>}

      {/* Sounds list */}
      <div className="flex flex-col gap-4">
        <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">
          {sounds.length} son{sounds.length !== 1 ? "s" : ""} disponible{sounds.length !== 1 ? "s" : ""}
        </h2>
        {sounds.length === 0 && (
          <p className="text-muted text-sm m-0">Aucun son uploadé pour le moment.</p>
        )}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3">
          {sounds.map((s) => (
            <div key={s.id} className="group relative flex flex-col rounded-xl overflow-hidden bg-surface2 border border-line/50 cursor-pointer" onClick={() => togglePlay(s)}>
              <div className="aspect-square flex items-center justify-center bg-surface2 relative">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-faint"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
                <div className="absolute inset-0 bg-bg/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  {playingId === s.id ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-text"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                  ) : (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" className="text-text"><polygon points="5,3 19,12 5,21"/></svg>
                  )}
                </div>
                {playingId === s.id && (
                  <div className="absolute bottom-1 left-1 w-2 h-2 rounded-full bg-hl animate-pulse" />
                )}
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); setDeleteId(s.id); }}
                  className="absolute top-1 right-1 w-6 h-6 rounded-full bg-bg/70 border-0 flex items-center justify-center cursor-pointer text-faint hover:text-pink md:hidden md:group-hover:flex"
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
              <div className="px-2 py-2 min-w-0">
                <div className="font-semibold text-xs truncate">{s.name}</div>
                <div className="text-[11px] text-muted">{formatDuration(s.duration)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {deleteId && (
        <ConfirmModal
          title="Supprimer ce son ?"
          message="Le fichier sera supprimé de R2. Les publications qui l'utilisent perdront leur son."
          loading={working}
          onConfirm={handleDelete}
          onCancel={() => setDeleteId(null)}
        />
      )}
    </div>
  );
}

function getAudioDuration(file: File): Promise<number> {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.addEventListener("loadedmetadata", () => {
      resolve(Math.round(audio.duration));
      URL.revokeObjectURL(audio.src);
    });
    audio.addEventListener("error", () => resolve(0));
    audio.src = URL.createObjectURL(file);
  });
}