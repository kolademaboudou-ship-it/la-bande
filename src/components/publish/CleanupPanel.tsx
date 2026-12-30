"use client";

import { useState } from "react";
import { deleteUnused, getUnusedFiles } from "@/app/publier/actions";
import { formatSize } from "@/lib/format-size";
import type { UnusedFile } from "@/lib/publish-types";
import { mediaUrl } from "@/lib/source";
import ConfirmModal from "./ConfirmModal";

function plural(count: number): string {
  return `${count} fichier${count > 1 ? "s" : ""}`;
}

export default function CleanupPanel({ code }: { code: string }) {
  const [files, setFiles] = useState<UnusedFile[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [message, setMessage] = useState("");

  const totalSize = files?.reduce((total, f) => total + f.size, 0) ?? 0;

  async function search() {
    setLoading(true);
    setMessage("");
    const res = await getUnusedFiles(code);
    setLoading(false);
    if (!res.ok) { setMessage(res.error); return; }
    setFiles(res.value);
  }

  async function clean() {
    if (!files) return;
    setLoading(true);
    const res = await deleteUnused(code, files.map((f) => f.key));
    setLoading(false);
    setConfirming(false);
    if (!res.ok) { setMessage(res.error); return; }
    const remaining = files.filter((f) => !res.value.includes(f.key));
    setFiles(remaining);
    setMessage(
      `${plural(res.value.length)} supprimé${res.value.length > 1 ? "s" : ""}.` +
        (remaining.length > 0 ? ` ${plural(remaining.length)} non supprimé${remaining.length > 1 ? "s" : ""} : relance la recherche.` : "")
    );
  }

  return (
    <section className="mt-6 p-5 md:p-7 rounded-[22px] bg-surface border border-line/50 flex flex-col gap-4">
      <h2 className="text-xs font-bold tracking-[2px] uppercase text-faint m-0">Nettoyer le stockage</h2>
      <p className="text-sm text-muted m-0">
        Cherche les fichiers restés dans R2 après un envoi raté, qu&apos;aucune vidéo n&apos;utilise. Ceux de moins d&apos;une heure sont ignorés.
      </p>

      {files && files.length > 0 && (
        <ul className="m-0 p-0 list-none flex flex-col gap-2">
          {files.map((f) => (
            <li key={f.key} className="flex flex-wrap items-center justify-between gap-x-4 text-sm">
              <a href={mediaUrl(`/${f.key}`)} target="_blank" rel="noopener noreferrer" className="min-h-11 inline-flex items-center text-text font-semibold break-all">
                {f.key}
              </a>
              <span className="text-muted">
                {formatSize(f.size)} · {new Date(f.lastModified).toLocaleDateString("fr-FR")}
              </span>
            </li>
          ))}
        </ul>
      )}
      {files?.length === 0 && !message && <p className="m-0 text-sm font-semibold text-text">Rien à nettoyer.</p>}
      {message && <p className="m-0 text-sm font-semibold text-text" aria-live="polite">{message}</p>}

      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={search} disabled={loading} className="min-h-11 px-5 rounded-full bg-surface2 text-text font-semibold text-sm border-0 cursor-pointer font-body disabled:opacity-50">
          {loading ? "Patiente…" : "Chercher les fichiers inutilisés"}
        </button>
        {files && files.length > 0 && (
          <button type="button" onClick={() => setConfirming(true)} disabled={loading} className="min-h-11 px-5 rounded-full bg-transparent text-pink font-semibold text-sm border-2 border-pink/30 cursor-pointer font-body disabled:opacity-50">
            Nettoyer ({formatSize(totalSize)})
          </button>
        )}
      </div>

      {confirming && files && (
        <ConfirmModal
          title={`Supprimer ${plural(files.length)} ?`}
          message={`${formatSize(totalSize)} seront libérés dans R2. Cette action est irréversible.`}
          loading={loading}
          onConfirm={clean}
          onCancel={() => setConfirming(false)}
        />
      )}
    </section>
  );
}
