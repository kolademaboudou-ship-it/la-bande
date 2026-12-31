import { formatSize } from "@/lib/format-size";
import type { StorageInfo } from "@/lib/publish-types";

export default function StorageBar({ storage, fileSize }: { storage: StorageInfo; fileSize?: number | null }) {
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
      {fileSize != null && fileSize > 0 && (
        <div className={`text-xs font-semibold ${wouldExceed ? "text-pink" : "text-hl"}`}>
          + {formatSize(fileSize)}{wouldExceed ? " — Pas assez d'espace !" : ""}
        </div>
      )}
    </div>
  );
}
