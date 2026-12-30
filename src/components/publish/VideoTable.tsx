"use client";

import { useState } from "react";
import type { Video } from "@/data/types";
import { events } from "@/data/events";
import { members } from "@/data/members";
import { parseSource, thumbnailUrl } from "@/lib/source";

const PER_PAGE = 10;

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
function fmtDate(d: string) {
  return new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric" });
}

function Thumb({ video }: { video: Video }) {
  const src = parseSource(video.src);
  const thumb = thumbnailUrl(src, video.thumbnail);
  return (
    <div className="w-16 h-10 rounded-lg overflow-hidden flex-none" style={{ background: eventColor(video.event) }}>
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="w-full h-full object-cover" />
      )}
    </div>
  );
}

function Actions({ video, onEdit, onDelete }: { video: Video; onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-2 flex-none">
      <a href={`/videos/${video.slug}`} className="min-h-9 px-3 rounded-full bg-transparent text-text font-semibold text-xs border-2 border-line no-underline inline-flex items-center cursor-pointer font-body hover:opacity-85">
        Voir
      </a>
      <button type="button" onClick={onEdit} className="min-h-9 px-3 rounded-full bg-surface2 text-text font-semibold text-xs border-0 cursor-pointer font-body">
        Modifier
      </button>
      <button type="button" onClick={onDelete} className="min-h-9 px-3 rounded-full bg-transparent text-pink font-semibold text-xs border-2 border-pink/30 cursor-pointer font-body">
        Supprimer
      </button>
    </div>
  );
}

function Pagination({ page, total, onChange }: { page: number; total: number; onChange: (p: number) => void }) {
  if (total <= 1) return null;
  return (
    <div className="flex items-center justify-center gap-2 pt-2">
      <button type="button" disabled={page <= 1} onClick={() => onChange(page - 1)} className="min-h-10 px-4 rounded-full bg-surface2 text-text text-sm font-semibold border-0 cursor-pointer font-body disabled:opacity-30">
        ←
      </button>
      {Array.from({ length: total }, (_, i) => (
        <button key={i} type="button" onClick={() => onChange(i + 1)} className={`min-h-10 w-10 rounded-full text-sm font-bold border-0 cursor-pointer font-body ${page === i + 1 ? "bg-lime text-dark" : "bg-surface2 text-text"}`}>
          {i + 1}
        </button>
      ))}
      <button type="button" disabled={page >= total} onClick={() => onChange(page + 1)} className="min-h-10 px-4 rounded-full bg-surface2 text-text text-sm font-semibold border-0 cursor-pointer font-body disabled:opacity-30">
        →
      </button>
    </div>
  );
}

export default function VideoTable({ videos, onEdit, onDelete }: {
  videos: Video[];
  onEdit: (v: Video) => void;
  onDelete: (v: Video) => void;
}) {
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState("");
  const filtered = query
    ? videos.filter((v) => {
        const q = query.toLowerCase();
        return v.title.toLowerCase().includes(q) || eventName(v.event).toLowerCase().includes(q) || memberNames(v.people).toLowerCase().includes(q);
      })
    : videos;
  const totalPages = Math.ceil(filtered.length / PER_PAGE);
  const safePage = Math.min(page, totalPages || 1);
  const slice = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  if (videos.length === 0) return null;

  return (
    <>
      {/* Recherche */}
      <div className="relative">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-faint pointer-events-none" width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true">
          <circle cx={11} cy={11} r={8} /><path d="m21 21-4.3-4.3" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }}
          placeholder="Rechercher par titre, événement ou personne…"
          className="w-full min-h-12 pl-11 pr-4 rounded-2xl bg-surface border border-line/50 text-text text-sm font-body outline-none focus:border-text placeholder:text-faint"
        />
      </div>

      {filtered.length === 0 && query && (
        <p className="text-muted text-sm text-center py-4">Aucun résultat pour « {query} »</p>
      )}

      {/* Desktop : tableau */}
      {filtered.length > 0 && (
      <div className="hidden md:block rounded-[22px] bg-surface border border-line/50 overflow-auto max-h-[70vh]">
        <table className="w-full text-sm border-collapse">
          <thead className="sticky top-0 bg-surface z-10">
            <tr className="text-left text-xs font-bold tracking-[1px] uppercase text-faint border-b-2 border-line/50">
              <th className="p-4 w-16" />
              <th className="p-4">Titre</th>
              <th className="p-4">Événement</th>
              <th className="p-4">Date</th>
              <th className="p-4">Source</th>
              <th className="p-4">Personnes</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {slice.map((v) => (
              <tr key={v.slug} className="border-b border-line/30 last:border-b-0 hover:bg-surface2/50">
                <td className="p-4"><Thumb video={v} /></td>
                <td className="p-4 font-semibold text-text max-w-[200px] truncate">{v.title}</td>
                <td className="p-4">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full flex-none" style={{ background: eventColor(v.event) }} />
                    {eventName(v.event)}
                  </span>
                </td>
                <td className="p-4 text-muted whitespace-nowrap">{fmtDate(v.date)}</td>
                <td className="p-4 text-faint">{sourceLabel(v.src)}</td>
                <td className="p-4 text-muted max-w-[160px] truncate">{memberNames(v.people) || "—"}</td>
                <td className="p-4 text-right">
                  <Actions video={v} onEdit={() => onEdit(v)} onDelete={() => onDelete(v)} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      )}

      {/* Mobile : cartes */}
      {filtered.length > 0 && (
      <div className="md:hidden flex flex-col gap-3">
        {slice.map((v) => (
          <div key={v.slug} className="flex flex-col gap-3 p-4 rounded-[22px] bg-surface border border-line/50">
            <div className="flex items-center gap-3">
              <Thumb video={v} />
              <div className="flex-1 min-w-0">
                <p className="m-0 font-semibold text-text text-sm truncate">{v.title}</p>
                <p className="m-0 text-xs text-muted mt-0.5">
                  <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: eventColor(v.event) }} />
                  {eventName(v.event)} · {fmtDate(v.date)}
                </p>
              </div>
            </div>
            <Actions video={v} onEdit={() => onEdit(v)} onDelete={() => onDelete(v)} />
          </div>
        ))}
      </div>
      )}

      <Pagination page={safePage} total={totalPages} onChange={setPage} />
    </>
  );
}
