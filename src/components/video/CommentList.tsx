"use client";

import { useEffect, useState } from "react";
import type { Comment } from "@/lib/comments";
import { getOrCreateVisitor } from "@/lib/pseudo";

function timeAgo(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return "À l'instant";
  if (mins < 60) return `il y a ${mins} min`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `il y a ${hours}h`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `il y a ${days}j`;
  return new Date(dateStr).toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
}

export default function CommentList({
  slug,
  comments,
  onDeleted,
}: {
  slug: string;
  comments: Comment[];
  onDeleted: () => void;
}) {
  const [visitorId, setVisitorId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  useEffect(() => {
    setVisitorId(getOrCreateVisitor().id);
  }, []);

  async function handleDelete(commentId: string) {
    if (!visitorId) return;
    setDeleting(commentId);
    try {
      await fetch("/api/commentaires", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, commentId, visitorId }),
      });
      onDeleted();
    } finally {
      setDeleting(null);
    }
  }

  if (comments.length === 0) {
    return <p className="text-sm text-faint m-0">Aucun commentaire pour l'instant. Sois le premier !</p>;
  }

  return (
    <div className="flex flex-col gap-4">
      {comments.map((c) => (
        <div key={c.id} className="flex gap-3">
          <div className="w-8 h-8 rounded-full bg-surface2 flex items-center justify-center text-text text-xs font-bold flex-none mt-0.5">
            {c.pseudo.charAt(0)}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2">
              <span className="text-sm font-bold text-text">{c.pseudo}</span>
              <span className="text-xs text-faint">{timeAgo(c.date)}</span>
              {c.visitorId === visitorId && (
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  disabled={deleting === c.id}
                  className="bg-transparent border-0 text-faint text-xs cursor-pointer p-0 hover:text-pink ml-auto"
                >
                  {deleting === c.id ? "…" : "Supprimer"}
                </button>
              )}
            </div>
            <p className="m-0 text-sm text-text leading-relaxed break-words whitespace-pre-wrap">{c.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
