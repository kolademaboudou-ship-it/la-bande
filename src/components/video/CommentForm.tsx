"use client";

import { useState, useEffect } from "react";
import { getOrCreateVisitor, updatePseudo } from "@/lib/pseudo";

export default function CommentForm({ slug, onPosted }: { slug: string; onPosted: () => void }) {
  const [visitor, setVisitor] = useState<{ id: string; pseudo: string } | null>(null);
  const [editingPseudo, setEditingPseudo] = useState(false);
  const [pseudoDraft, setPseudoDraft] = useState("");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setVisitor(getOrCreateVisitor());
  }, []);

  if (!visitor) return null;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim() || !visitor) return;
    setSending(true);
    setError("");
    try {
      const res = await fetch("/api/commentaires", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, visitorId: visitor.id, pseudo: visitor.pseudo, text }),
      });
      if (!res.ok) {
        const data = await res.json();
        setError(data.error || "Erreur");
        return;
      }
      setText("");
      onPosted();
    } catch {
      setError("Erreur réseau, réessaie.");
    } finally {
      setSending(false);
    }
  }

  async function savePseudo() {
    if (!pseudoDraft.trim() || !visitor) return;
    const newPseudo = pseudoDraft.trim().slice(0, 30);
    updatePseudo(newPseudo);
    setVisitor({ ...visitor, pseudo: newPseudo });
    setEditingPseudo(false);
    await fetch("/api/commentaires", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ slug, visitorId: visitor.id, pseudo: newPseudo }),
    });
    onPosted();
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-full bg-hl flex items-center justify-center text-dark text-xs font-bold flex-none">
          {visitor.pseudo.charAt(0)}
        </div>
        {editingPseudo ? (
          <div className="flex items-center gap-2 flex-1">
            <input
              type="text"
              value={pseudoDraft}
              onChange={(e) => setPseudoDraft(e.target.value)}
              maxLength={30}
              className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-bg border border-line text-text text-sm font-body"
              autoFocus
            />
            <button type="button" onClick={savePseudo} className="px-3 py-2 rounded-xl bg-hl text-dark text-sm font-bold border-0 cursor-pointer">
              OK
            </button>
            <button type="button" onClick={() => setEditingPseudo(false)} className="px-3 py-2 rounded-xl bg-transparent border border-line text-muted text-sm font-body cursor-pointer">
              Annuler
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-text">{visitor.pseudo}</span>
            <button
              type="button"
              onClick={() => { setPseudoDraft(visitor.pseudo); setEditingPseudo(true); }}
              className="bg-transparent border-0 text-faint cursor-pointer p-0 hover:text-text"
              aria-label="Modifier le pseudo"
            >
              <PenIcon />
            </button>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Ajouter un commentaire…"
          maxLength={1000}
          rows={3}
          className="w-full resize-none px-4 py-3 rounded-2xl bg-bg border border-line text-text text-sm font-body placeholder:text-faint resize-y"
        />
        <button
          type="submit"
          disabled={!text.trim() || sending}
          className="self-end px-5 py-3 rounded-full bg-hl text-dark text-sm font-bold border-0 cursor-pointer disabled:opacity-40"
        >
          {sending ? "…" : "Envoyer"}
        </button>
      </div>

      {error && <p className="m-0 text-sm text-pink">{error}</p>}
    </form>
  );
}

function PenIcon() {
  return (
    <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
    </svg>
  );
}
