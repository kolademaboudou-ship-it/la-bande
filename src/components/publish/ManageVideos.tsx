"use client";

import { useState } from "react";
import { events } from "@/data/events";
import { members } from "@/data/members";
import type { Video } from "@/data/types";
import FormField, { inputClass } from "./FormField";
import PeoplePicker from "./PeoplePicker";

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function eventName(slug: string) {
  return events.find((e) => e.slug === slug)?.name ?? slug;
}

function eventColor(slug: string) {
  return events.find((e) => e.slug === slug)?.color ?? "#888";
}

function memberNames(slugs: string[]) {
  return slugs.map((s) => members.find((m) => m.slug === s)?.name ?? s).join(", ");
}

function sourceLabel(src: string) {
  if (src.includes("tiktok.com")) return "TikTok";
  if (src.includes("youtube.com") || src.includes("youtu.be")) return "YouTube";
  return "Fichier local";
}

function EditView({ video, onBack }: { video: Video; onBack: () => void }) {
  const [src, setSrc] = useState(video.src);

  return (
    <div className="flex flex-col gap-5 max-w-[720px]">
      <button type="button" onClick={onBack} className="self-start text-sm font-semibold text-muted hover:text-text bg-transparent border-0 cursor-pointer font-body p-0">
        &larr; Retour à la liste
      </button>
      <div className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
        <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">Modifier le post</h2>

        {/* Current media */}
        <div className="flex flex-col gap-3">
          <span className="text-[13px] font-bold tracking-[1px] uppercase text-faint">Média actuel</span>
          <div className="flex flex-col gap-3 p-4 rounded-[18px] bg-bg border border-line/50">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="m-0 text-sm font-semibold text-text truncate">{sourceLabel(src)}</p>
                <p className="m-0 text-xs text-muted truncate">{src}</p>
              </div>
              <button type="button" onClick={() => setSrc("")} className="flex-none min-h-9 px-3 rounded-full bg-transparent text-pink font-semibold text-xs border border-pink/30 cursor-pointer font-body">
                Retirer
              </button>
            </div>
            {!src && (
              <div className="flex flex-col gap-2 pt-2 border-t border-line/30">
                <p className="m-0 text-xs text-pink font-semibold">Vidéo retirée — ajoute une nouvelle source :</p>
                <input type="url" placeholder="https://www.tiktok.com/@compte/video/…" className="w-full h-11 px-4 rounded-xl bg-surface border-2 border-line text-text text-sm font-body outline-none focus:border-text" />
                <span className="text-xs text-muted">ou</span>
                <input type="file" accept="video/mp4,video/quicktime,video/webm" className="w-full p-3 rounded-xl bg-surface border-2 border-dashed border-line text-text text-sm file:mr-3 file:px-3 file:py-1.5 file:rounded-full file:border-0 file:bg-lime file:text-dark file:font-bold file:text-xs file:cursor-pointer" />
              </div>
            )}
          </div>
        </div>

        <FormField label="Titre">
          <input defaultValue={video.title} maxLength={120} className={inputClass} />
        </FormField>
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Événement">
            <select defaultValue={video.event} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text">
              {events.map((ev) => <option key={ev.slug} value={ev.slug}>{ev.name}</option>)}
            </select>
          </FormField>
          <FormField label="Date">
            <input type="date" defaultValue={video.date} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text [-webkit-appearance:none]" />
          </FormField>
        </div>
        <FormField label="Description (optionnel)">
          <textarea defaultValue={video.description ?? ""} maxLength={500} rows={3} placeholder="Raconte ce qui s'est passé…" className="w-full px-5 py-4 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text resize-none" />
        </FormField>
        <div className="flex gap-3">
          <button type="button" className="min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer">
            Enregistrer
          </button>
          <button type="button" onClick={onBack} className="min-h-12 px-6 rounded-full bg-transparent text-muted font-bold text-[15px] border-2 border-line cursor-pointer font-body">
            Annuler
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ video, onConfirm, onCancel }: { video: Video; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/80 backdrop-blur-sm p-4" onClick={onCancel}>
      <div className="bg-surface border border-line rounded-[22px] p-6 md:p-8 max-w-sm w-full flex flex-col gap-5" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-text m-0">Supprimer ce post ?</h3>
        <p className="text-sm text-muted m-0">
          « {video.title} » sera définitivement supprimé. Cette action est irréversible.
        </p>
        <div className="flex gap-3 justify-end">
          <button type="button" onClick={onCancel} className="min-h-11 px-5 rounded-full bg-transparent text-muted font-semibold text-sm border-2 border-line cursor-pointer font-body">
            Annuler
          </button>
          <button type="button" onClick={onConfirm} className="min-h-11 px-5 rounded-full bg-pink text-dark font-bold text-sm border-0 cursor-pointer font-body">
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
}

export default function ManageVideos({ allVideos }: { allVideos: Video[] }) {
  const [editing, setEditing] = useState<Video | null>(null);
  const [deleting, setDeleting] = useState<Video | null>(null);

  if (editing) return <EditView video={editing} onBack={() => setEditing(null)} />;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted m-0">{allVideos.length} vidéo{allVideos.length > 1 ? "s" : ""}</p>
      {allVideos.map((v) => (
        <div key={v.slug} className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5 p-4 md:p-5 rounded-[22px] bg-surface border border-line/50">
          <div className="flex-1 min-w-0">
            <p className="m-0 font-semibold text-text truncate">{v.title}</p>
            <p className="m-0 text-sm text-muted mt-1 flex items-center gap-1 flex-wrap">
              <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: eventColor(v.event) }} />
              {eventName(v.event)} · {formatDate(v.date)}
              {v.people.length > 0 && <span> · {memberNames(v.people)}</span>}
            </p>
          </div>
          <div className="flex gap-2 flex-none">
            <button type="button" onClick={() => setEditing(v)} className="min-h-10 px-4 rounded-full bg-surface2 text-text font-semibold text-sm border-0 cursor-pointer font-body">
              Modifier
            </button>
            <button type="button" onClick={() => setDeleting(v)} className="min-h-10 px-4 rounded-full bg-transparent text-pink font-semibold text-sm border-2 border-pink/30 cursor-pointer font-body">
              Supprimer
            </button>
          </div>
        </div>
      ))}
      {deleting && <DeleteModal video={deleting} onConfirm={() => setDeleting(null)} onCancel={() => setDeleting(null)} />}
    </div>
  );
}
