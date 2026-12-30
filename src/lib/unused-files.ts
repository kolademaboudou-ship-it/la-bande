import { videos as staticVideos } from "@/data/videos";
import { readCatalog } from "./catalog";
import type { UnusedFile } from "./publish-types";
import { deleteR2Object, listObjects } from "./r2";

/** Noms créés par le site : un fichier déposé à la main dans R2 n'est jamais effacé. */
const SITE_FILE = /^(videos|miniatures)\/\d{4}-\d{2}-\d{2}-[0-9a-f]{8}\.(mp4|mov|webm|jpg)$/;
const RECENT_MS = 60 * 60 * 1000;

async function usageCheck(options?: { mustExist: boolean }): Promise<(key: string) => boolean> {
  const published = JSON.stringify([...staticVideos, ...(await readCatalog(options))]);
  return (key) => published.includes(key);
}

export async function findUnusedFiles(): Promise<UnusedFile[]> {
  const objects = [...(await listObjects("videos/")), ...(await listObjects("miniatures/"))];
  // Sans liste des vidéos, tout semblerait inutilisé : on s'arrête plutôt que de tout proposer.
  const isUsed = await usageCheck({ mustExist: true });
  const limit = Date.now() - RECENT_MS;
  return objects.filter((o) => SITE_FILE.test(o.key) && Date.parse(o.lastModified) < limit && !isUsed(o.key));
}

/** Efface les fichiers demandés s'ils sont toujours inutilisés, et renvoie ceux qui l'ont été. */
export async function deleteUnusedFiles(keys: string[]): Promise<string[]> {
  const targets = (await findUnusedFiles()).map((f) => f.key).filter((key) => keys.includes(key));
  const results = await Promise.allSettled(targets.map(deleteR2Object));
  return targets.filter((_, i) => results[i].status === "fulfilled");
}

/** Après une publication ratée. En cas de doute, les fichiers restent et le nettoyage les proposera. */
export async function discardUpload(paths: (string | undefined)[]): Promise<void> {
  const keys = paths.map((path) => path?.slice(1) ?? "").filter((key) => SITE_FILE.test(key));
  if (keys.length === 0) return;
  try {
    const isUsed = await usageCheck();
    await Promise.all(keys.filter((key) => !isUsed(key)).map(deleteR2Object));
  } catch (error) {
    console.error("Fichiers d'une publication ratée non effacés.", error);
  }
}
