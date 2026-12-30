"use client";

import { useEffect, useRef, useState } from "react";
import { events } from "@/data/events";
import { members } from "@/data/members";
import type { Video } from "@/data/types";
import type { MemberSlug } from "@/data/members";
import { getPublishedVideos, deleteVideo, updateVideo } from "@/app/publier/actions";
import { parseSource, thumbnailUrl } from "@/lib/source";
import CleanupPanel from "./CleanupPanel";
import ConfirmModal from "./ConfirmModal";
import FormField, { inputClass } from "./FormField";
import PeoplePicker from "./PeoplePicker";

const CODE_KEY = "la-bande-code";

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
  return "Fichier";
}

function EditView({ video, code, onDone }: { video: Video; code: string; onDone: (updated?: Video) => void }) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSave(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const updates: Partial<Omit<Video, "slug">> = {
      title: String(fd.get("title") ?? "").trim(),
      event: String(fd.get("event") ?? "") as Video["event"],
      date: String(fd.get("date") ?? ""),
      people: fd.getAll("people").map(String) as MemberSlug[],
      description: String(fd.get("description") ?? "").trim() || undefined,
    };
    const newSrc = String(fd.get("src") ?? "").trim();
    if (newSrc && newSrc !== video.src) updates.src = newSrc;

    setSaving(true);
    setError("");
    const res = await updateVideo(code, video.slug, updates);
    setSaving(false);
    if (!res.ok) { setError(res.error); return; }
    onDone({ ...video, ...updates });
  }

  return (
    <div className="flex flex-col gap-5">
      <button type="button" onClick={() => onDone()} className="self-start text-sm font-semibold text-muted hover:text-text bg-transparent border-0 cursor-pointer font-body p-0">
        &larr; Retour à la liste
      </button>
      <form ref={formRef} onSubmit={handleSave} className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
        <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">Modifier le post</h2>

        <FormField label="Source (lien ou chemin)">
          <input name="src" defaultValue={video.src} className={inputClass} />
        </FormField>
        <FormField label="Titre">
          <input name="title" defaultValue={video.title} required maxLength={120} className={inputClass} />
        </FormField>
        <div className="grid gap-5 md:grid-cols-2">
          <FormField label="Événement">
            <select name="event" defaultValue={video.event} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text">
              {events.map((ev) => <option key={ev.slug} value={ev.slug}>{ev.name}</option>)}
            </select>
          </FormField>
          <FormField label="Date">
            <input name="date" type="date" defaultValue={video.date} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text [-webkit-appearance:none]" />
          </FormField>
        </div>
        <PeoplePicker defaultSelected={video.people} />
        <FormField label="Description (optionnel)">
          <textarea name="description" defaultValue={video.description ?? ""} maxLength={500} rows={3} placeholder="Raconte ce qui s'est passé…" className="w-full px-5 py-4 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text resize-none" />
        </FormField>

        {error && <p className="m-0 text-sm font-semibold text-pink">{error}</p>}
        <div className="flex gap-3">
          <button type="submit" disabled={saving} className="min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer disabled:opacity-50">
            {saving ? "Enregistrement…" : "Enregistrer"}
          </button>
          <button type="button" onClick={() => onDone()} disabled={saving} className="min-h-12 px-6 rounded-full bg-transparent text-muted font-bold text-[15px] border-2 border-line cursor-pointer font-body">
            Annuler
          </button>
        </div>
      </form>
    </div>
  );
}

export default function ManageVideos() {
  const [code, setCode] = useState("");
  const [videos, setVideos] = useState<Video[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<Video | null>(null);
  const [deleting, setDeleting] = useState<Video | null>(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => { setCode(localStorage.getItem(CODE_KEY) ?? ""); }, []);

  async function loadVideos() {
    if (!code.trim()) { setError("Entre le code de la bande."); return; }
    setLoading(true);
    setError("");
    const res = await getPublishedVideos(code);
    setLoading(false);
    if (!res.ok) { setError(res.error); return; }
    localStorage.setItem(CODE_KEY, code);
    setVideos(res.value);
  }

  async function handleDelete() {
    if (!deleting) return;
    setDeleteLoading(true);
    const res = await deleteVideo(code, deleting.slug);
    setDeleteLoading(false);
    if (!res.ok) { setError(res.error); setDeleting(null); return; }
    setVideos((prev) => prev?.filter((v) => v.slug !== deleting.slug) ?? null);
    setDeleting(null);
  }

  function handleEditDone(updated?: Video) {
    if (updated) {
      setVideos((prev) => prev?.map((v) => (v.slug === updated.slug ? updated : v)) ?? null);
    }
    setEditing(null);
  }

  if (editing) return <EditView video={editing} code={code} onDone={handleEditDone} />;

  if (videos === null) {
    return (
      <div className="max-w-sm flex flex-col gap-4">
        <p className="text-sm text-muted m-0">Entre le code de la bande pour accéder aux vidéos publiées.</p>
        <input
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && loadVideos()}
          placeholder="Code à 6 chiffres"
          className={inputClass}
        />
        {error && <p className="m-0 text-sm font-semibold text-pink">{error}</p>}
        <button type="button" onClick={loadVideos} disabled={loading} className="min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer font-body disabled:opacity-50">
          {loading ? "Chargement…" : "Voir les vidéos"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <p className="text-sm text-muted m-0">{videos.length} vidéo{videos.length !== 1 ? "s" : ""} publiée{videos.length !== 1 ? "s" : ""} sur R2</p>
        <a href="/publier" className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-lime text-dark font-bold text-sm no-underline hover:opacity-85">
          + Nouvelle vidéo
        </a>
      </div>
      {videos.length === 0 && (
        <p className="text-muted text-sm">Aucune vidéo publiée pour le moment. Publie ta première vidéo depuis la page de publication.</p>
      )}
      {error && <p className="m-0 text-sm font-semibold text-pink">{error}</p>}
      {videos.map((v) => {
        const src = parseSource(v.src);
        const thumb = thumbnailUrl(src, v.thumbnail);
        return (
          <div key={v.slug} className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5 p-4 md:p-5 rounded-[22px] bg-surface border border-line/50">
            <div className="w-[100px] h-[64px] rounded-xl overflow-hidden flex-none" style={{ background: eventColor(v.event) }}>
              {thumb && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt="" className="w-full h-full object-cover" />
              )}
            </div>
            <div className="flex-1 min-w-0">
              <p className="m-0 font-semibold text-text truncate">{v.title}</p>
              <p className="m-0 text-sm text-muted mt-1 flex items-center gap-1 flex-wrap">
                <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: eventColor(v.event) }} />
                {eventName(v.event)} · {formatDate(v.date)} · <span className="text-faint">{sourceLabel(v.src)}</span>
                {v.people.length > 0 && <span> · {memberNames(v.people)}</span>}
              </p>
            </div>
            <div className="flex gap-2 flex-none">
              <a href={`/videos/${v.slug}`} className="min-h-10 px-4 rounded-full bg-transparent text-text font-semibold text-sm border-2 border-line no-underline inline-flex items-center cursor-pointer font-body hover:opacity-85">
                Voir
              </a>
              <button type="button" onClick={() => setEditing(v)} className="min-h-10 px-4 rounded-full bg-surface2 text-text font-semibold text-sm border-0 cursor-pointer font-body">
                Modifier
              </button>
              <button type="button" onClick={() => setDeleting(v)} className="min-h-10 px-4 rounded-full bg-transparent text-pink font-semibold text-sm border-2 border-pink/30 cursor-pointer font-body">
                Supprimer
              </button>
            </div>
          </div>
        );
      })}
      <CleanupPanel code={code} />
      {deleting && (
        <ConfirmModal
          title="Supprimer ce post ?"
          message={`« ${deleting.title} » sera définitivement supprimé. Cette action est irréversible.`}
          loading={deleteLoading}
          onConfirm={handleDelete}
          onCancel={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
