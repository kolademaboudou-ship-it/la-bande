import { r2Fetch, deleteR2Object } from "./r2";

const COMMENTS_PREFIX = "commentaires/";
const LOCKS_PREFIX = "commentaires/locks/";
const LOCK_TTL_MS = 10_000;
const MAX_RETRIES = 6;
const RETRY_DELAY_MS = 500;

export interface Comment {
  id: string;
  visitorId: string;
  pseudo: string;
  text: string;
  date: string;
}

function commentsKey(slug: string) {
  return `${COMMENTS_PREFIX}${slug}.json`;
}

function lockKey(slug: string) {
  return `${LOCKS_PREFIX}${slug}.lock`;
}

async function acquireLock(slug: string): Promise<boolean> {
  const key = lockKey(slug);

  const existing = await r2Fetch(key, { method: "GET" });
  if (existing.ok) {
    const body = await existing.text();
    const lockTime = parseInt(body, 10);
    if (Date.now() - lockTime < LOCK_TTL_MS) return false;
  }

  await r2Fetch(key, {
    method: "PUT",
    body: String(Date.now()),
    headers: { "Content-Type": "text/plain" },
  });
  return true;
}

async function releaseLock(slug: string) {
  try { await deleteR2Object(lockKey(slug)); } catch { /* best effort */ }
}

export async function readComments(slug: string): Promise<Comment[]> {
  const res = await r2Fetch(commentsKey(slug), { method: "GET" });
  if (!res.ok) return [];
  return (await res.json()) as Comment[];
}

export async function addComment(slug: string, comment: Comment): Promise<Comment[]> {
  for (let i = 0; i < MAX_RETRIES; i++) {
    const locked = await acquireLock(slug);
    if (locked) {
      try {
        const comments = await readComments(slug);
        comments.push(comment);
        await r2Fetch(commentsKey(slug), {
          method: "PUT",
          body: JSON.stringify(comments),
          headers: { "Content-Type": "application/json" },
        });
        return comments;
      } finally {
        await releaseLock(slug);
      }
    }
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
  }
  throw new Error("Impossible d'écrire le commentaire, réessaie.");
}

export async function updatePseudoInComments(slug: string, visitorId: string, newPseudo: string): Promise<Comment[]> {
  for (let i = 0; i < MAX_RETRIES; i++) {
    const locked = await acquireLock(slug);
    if (locked) {
      try {
        const comments = await readComments(slug);
        for (const c of comments) {
          if (c.visitorId === visitorId) c.pseudo = newPseudo;
        }
        await r2Fetch(commentsKey(slug), {
          method: "PUT",
          body: JSON.stringify(comments),
          headers: { "Content-Type": "application/json" },
        });
        return comments;
      } finally {
        await releaseLock(slug);
      }
    }
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
  }
  throw new Error("Impossible de mettre à jour le pseudo, réessaie.");
}

export async function deleteComment(slug: string, commentId: string, visitorId: string): Promise<Comment[]> {
  for (let i = 0; i < MAX_RETRIES; i++) {
    const locked = await acquireLock(slug);
    if (locked) {
      try {
        const comments = await readComments(slug);
        const filtered = comments.filter((c) => !(c.id === commentId && c.visitorId === visitorId));
        await r2Fetch(commentsKey(slug), {
          method: "PUT",
          body: JSON.stringify(filtered),
          headers: { "Content-Type": "application/json" },
        });
        return filtered;
      } finally {
        await releaseLock(slug);
      }
    }
    await new Promise((r) => setTimeout(r, RETRY_DELAY_MS));
  }
  throw new Error("Impossible de supprimer le commentaire, réessaie.");
}
