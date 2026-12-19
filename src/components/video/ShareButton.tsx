"use client";

import { useState } from "react";

export default function ShareButton() {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* noop */
    }
  }

  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-[10px] px-6 py-4 rounded-full border-0 bg-lime text-dark font-bold text-base font-body cursor-pointer"
    >
      {copied ? "Lien copié !" : "Copier le lien"}
    </button>
  );
}
