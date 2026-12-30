import { unstable_cache } from "next/cache";
import { listObjects, r2Fetch, VIEWS_PREFIX } from "./r2";
import type { ViewCounts, ViewKind } from "./view-types";

const REFRESH_SECONDS = process.env.NODE_ENV === "development" ? 5 : 300;

/** Une marque par visiteur et par contenu : revoir réécrit la même marque, sans ajouter de vue. */
export async function recordView(kind: ViewKind, slug: string, visitorId: string): Promise<void> {
  const res = await r2Fetch(`${VIEWS_PREFIX}${kind}/${slug}/${visitorId}`, { method: "PUT", body: "1" });
  if (!res.ok) throw new Error(`Enregistrement de la vue impossible (R2 a répondu ${res.status}).`);
}

async function countViews(): Promise<ViewCounts> {
  const counts: ViewCounts = { videos: {}, evenements: {} };
  for (const { key } of await listObjects(VIEWS_PREFIX)) {
    const [, kind, slug] = key.split("/");
    if (kind !== "videos" && kind !== "evenements") continue;
    counts[kind][slug] = (counts[kind][slug] ?? 0) + 1;
  }
  return counts;
}

const cachedViewCounts = unstable_cache(countViews, ["view-counts"], { revalidate: REFRESH_SECONDS });

export async function getViewCounts(): Promise<ViewCounts | null> {
  try {
    return await cachedViewCounts();
  } catch (error) {
    console.error("Comptage des vues impossible, elles ne sont pas affichées.", error);
    return null;
  }
}
