"use client";

import { useEffect, useState } from "react";

export default function CommentCount({ slug }: { slug: string }) {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    fetch(`/api/commentaires?slug=${slug}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data: unknown[]) => setCount(data.length))
      .catch(() => {});
  }, [slug]);

  return (
    <a
      href="#commentaires"
      className="inline-flex items-center gap-1.5 px-[14px] py-2 rounded-full text-sm font-semibold border-2 border-line no-underline text-text hover:opacity-85"
    >
      <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
      {count !== null ? count : "…"}
    </a>
  );
}
