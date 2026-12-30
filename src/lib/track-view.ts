import type { ViewCounts, ViewKind } from "./view-types";

const sent = new Set<string>();
let queue: Promise<void> = Promise.resolve();

/** Envois l'un après l'autre : le premier reçoit le cookie du visiteur, les suivants le réutilisent. */
export function trackView(kind: ViewKind, slug: string): void {
  const id = `${kind}/${slug}`;
  if (sent.has(id)) return;
  sent.add(id);
  queue = queue.then(async () => {
    try {
      const res = await fetch("/api/vues", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind, slug }),
        keepalive: true,
      });
      if (!res.ok) sent.delete(id);
    } catch {
      sent.delete(id);
    }
  });
}

/** `undefined` quand le comptage est indisponible : on n'affiche alors aucun chiffre. */
export function viewsOf(counts: ViewCounts | null, kind: ViewKind, slug: string): number | undefined {
  return counts ? (counts[kind][slug] ?? 0) : undefined;
}
