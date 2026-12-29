"use client";

import { useEffect, useRef, useState } from "react";
import { getPublishedVideos, updateVideo, deleteVideo } from "@/app/publier/actions";
import { events } from "@/data/events";
import { members } from "@/data/members";
import type { Video } from "@/data/types";
import FormField, { inputClass } from "./FormField";
import PeoplePicker from "./PeoplePicker";

const CODE_KEY = "la-bande-code";

type EditingVideo = Video & { _dirty?: boolean };

function formatDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function eventName(slug: string) {
  return events.find((e) => e.slug === slug)?.name ?? slug;
}

function memberNames(slugs: string[]) {
  return slugs.map((s) => members.find((m) => m.slug === s)?.name ?? s).join(", ");
}

export default function ManageVideos() {
  const [code, setCode] = useState("");
  const [videos, setVideos] = useState<Video[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState<EditingVideo | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const codeRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const saved = localStorage.getItem(CODE_KEY) ?? "";
    setCode(saved);
    if (codeRef.current) codeRef.current.value = saved;
  }, []);

  async function loadVideos() {
    setError("");
    const c = codeRef.current?.value ?? code;
    setCode(c);
    const result = await getPublishedVideos(c);
    if (!result.ok) { setError(result.error); return; }
    localStorage.setItem(CODE_KEY, c);
    setVideos(result.value.sort((a, b) => b.date.localeCompare(a.date)));
    setLoaded(true);
  }

  async function handleDelete(slug: string) {
    if (!confirm(`Supprimer « ${videos.find((v) => v.slug === slug)?.title} » ?`)) return;
    setDeleting(slug);
    const result = await deleteVideo(code, slug);
    setDeleting(null);
    if (!result.ok) { setError(result.error); return; }
    setVideos((prev) => prev.filter((v) => v.slug !== slug));
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    const { slug, _dirty, ...rest } = editing;
    const result = await updateVideo(code, slug, rest);
    setSaving(false);
    if (!result.ok) { setError(result.error); return; }
    setVideos((prev) => prev.map((v) => (v.slug === slug ? { ...v, ...rest } : v)));
    setEditing(null);
  }

  if (editing) {
    return (
      <div className="flex flex-col gap-5 max-w-[720px]">
        <button type="button" onClick={() => setEditing(null)} className="self-start text-sm font-semibold text-muted hover:text-text">
          &larr; Retour à la liste
        </button>
        <div className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
          <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">Modifier la vidéo</h2>
          <FormField label="Titre">
            <input value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} maxLength={120} className={inputClass} />
          </FormField>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Événement">
              <select value={editing.event} onChange={(e) => setEditing({ ...editing, event: e.target.value as Video["event"] })} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text">
                {events.map((ev) => <option key={ev.slug} value={ev.slug}>{ev.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date">
              <input type="date" value={editing.date} onChange={(e) => setEditing({ ...editing, date: e.target.value })} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text [-webkit-appearance:none]" />
            </FormField>
          </div>
          <FormField label="Description (optionnel)">
            <textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} maxLength={500} rows={3} className="w-full px-5 py-4 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text resize-none" />
          </FormField>
          {error && <p className="text-sm font-semibold text-pink m-0">{error}</p>}
          <div className="flex gap-3">
            <button type="button" disabled={saving} onClick={handleSave} className="min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer disabled:opacity-60">
              {saving ? "Enregistrement…" : "Enregistrer"}
            </button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-12 px-6 rounded-full bg-transparent text-muted font-bold text-[15px] border-2 border-line cursor-pointer">
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="flex flex-col gap-5 max-w-[720px]">
        <div className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
          <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0 flex items-center gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            Accès
          </h2>
          <FormField label="Code de la bande" hint="Le même code que pour publier.">
            <input ref={codeRef} type="password" autoComplete="off" className={inputClass} />
          </FormField>
          {error && <p className="text-sm font-semibold text-pink m-0">{error}</p>}
          <button type="button" onClick={loadVideos} className="self-start min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer">
            Charger les vidéos
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-w-[900px]">
      <p className="text-sm text-muted m-0">{videos.length} vidéo{videos.length > 1 ? "s" : ""} publiée{videos.length > 1 ? "s" : ""} via le site</p>
      {error && <p className="text-sm font-semibold text-pink m-0">{error}</p>}
      {videos.length === 0 && (
        <p className="text-muted text-center py-12">Aucune vidéo publiée via le site pour l&apos;instant.</p>
      )}
      {videos.map((v) => (
        <div key={v.slug} className="flex flex-col md:flex-row md:items-center gap-3 md:gap-5 p-4 md:p-5 rounded-[22px] bg-surface border border-line/50">
          <div className="flex-1 min-w-0">
            <p className="m-0 font-semibold text-text truncate">{v.title}</p>
            <p className="m-0 text-sm text-muted mt-1">
              {eventName(v.event)} · {formatDate(v.date)}
              {v.people.length > 0 && <> · {memberNames(v.people)}</>}
            </p>
          </div>
          <div className="flex gap-2 flex-none">
            <button
              type="button"
              onClick={() => setEditing({ ...v })}
              className="min-h-10 px-4 rounded-full bg-surface2 text-text font-semibold text-sm border-0 cursor-pointer hover:bg-line transition-colors"
            >
              Modifier
            </button>
            <button
              type="button"
              disabled={deleting === v.slug}
              onClick={() => handleDelete(v.slug)}
              className="min-h-10 px-4 rounded-full bg-transparent text-pink font-semibold text-sm border-2 border-pink/30 cursor-pointer hover:bg-pink/10 transition-colors disabled:opacity-60"
            >
              {deleting === v.slug ? "…" : "Supprimer"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
