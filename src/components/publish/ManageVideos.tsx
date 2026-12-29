"use client";

import { useState } from "react";
import { events } from "@/data/events";
import { members } from "@/data/members";
import type { Video } from "@/data/types";
import FormField, { inputClass } from "./FormField";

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

export default function ManageVideos({ allVideos }: { allVideos: Video[] }) {
  const [editing, setEditing] = useState<Video | null>(null);

  if (editing) {
    return (
      <div className="flex flex-col gap-5 max-w-[720px]">
        <button type="button" onClick={() => setEditing(null)} className="self-start text-sm font-semibold text-muted hover:text-text bg-transparent border-0 cursor-pointer font-body p-0">
          &larr; Retour à la liste
        </button>
        <div className="p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-5">
          <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">Modifier la vidéo</h2>
          <FormField label="Titre">
            <input defaultValue={editing.title} maxLength={120} className={inputClass} />
          </FormField>
          <div className="grid gap-5 md:grid-cols-2">
            <FormField label="Événement">
              <select defaultValue={editing.event} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text">
                {events.map((ev) => <option key={ev.slug} value={ev.slug}>{ev.name}</option>)}
              </select>
            </FormField>
            <FormField label="Date">
              <input type="date" defaultValue={editing.date} className="w-full min-h-14 px-4 py-3 rounded-xl bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text [-webkit-appearance:none]" />
            </FormField>
          </div>
          <FormField label="Description (optionnel)">
            <textarea defaultValue={editing.description ?? ""} maxLength={500} rows={3} className="w-full px-5 py-4 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text resize-none" />
          </FormField>
          <div className="flex gap-3">
            <button type="button" className="min-h-12 px-6 rounded-full bg-lime text-dark font-bold text-[15px] border-0 cursor-pointer">
              Enregistrer
            </button>
            <button type="button" onClick={() => setEditing(null)} className="min-h-12 px-6 rounded-full bg-transparent text-muted font-bold text-[15px] border-2 border-line cursor-pointer font-body">
              Annuler
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 max-w-[900px]">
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
            <button
              type="button"
              onClick={() => setEditing(v)}
              className="min-h-10 px-4 rounded-full bg-surface2 text-text font-semibold text-sm border-0 cursor-pointer font-body"
            >
              Modifier
            </button>
            <button
              type="button"
              className="min-h-10 px-4 rounded-full bg-transparent text-pink font-semibold text-sm border-2 border-pink/30 cursor-pointer font-body"
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
