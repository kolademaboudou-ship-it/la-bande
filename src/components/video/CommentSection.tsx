"use client";

import { useCallback, useEffect, useState } from "react";
import type { Comment } from "@/lib/comments";
import CommentForm from "./CommentForm";
import CommentList from "./CommentList";

export default function CommentSection({ slug }: { slug: string }) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    try {
      const res = await fetch(`/api/commentaires?slug=${slug}`);
      if (res.ok) setComments(await res.json());
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => { fetchComments(); }, [fetchComments]);

  return (
    <div className="flex flex-col gap-5 p-5 rounded-[22px] bg-surface border border-line/50">
      <div className="text-[13px] font-bold tracking-[1px] uppercase text-faint">
        Commentaires {!loading && comments.length > 0 && `(${comments.length})`}
      </div>

      <CommentForm slug={slug} onPosted={fetchComments} />

      {loading ? (
        <p className="text-sm text-faint m-0">Chargement…</p>
      ) : (
        <CommentList slug={slug} comments={comments} onDeleted={fetchComments} />
      )}
    </div>
  );
}
