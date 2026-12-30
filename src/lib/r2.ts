import { AwsClient } from "aws4fetch";

const UPLOAD_URL_LIFETIME_SECONDS = 600;
export const VIEWS_PREFIX = "vues/";

function r2() {
  const { R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
  if (!R2_ACCOUNT_ID || !R2_BUCKET || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
    throw new Error("R2 n'est pas configuré (R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY).");
  }
  return {
    client: new AwsClient({
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
      service: "s3",
      region: "auto",
      retries: 4,
    }),
    bucketUrl: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com/${R2_BUCKET}`,
  };
}

export async function createUploadUrl(key: string, contentType: string): Promise<string> {
  const { client, bucketUrl } = r2();
  const url = new URL(`${bucketUrl}/${key}`);
  url.searchParams.set("X-Amz-Expires", String(UPLOAD_URL_LIFETIME_SECONDS));
  const signed = await client.sign(url, {
    method: "PUT",
    headers: { "Content-Type": contentType },
    aws: { signQuery: true },
  });
  return signed.url;
}

export function r2Fetch(key: string, init: RequestInit): Promise<Response> {
  const { client, bucketUrl } = r2();
  return client.fetch(`${bucketUrl}/${key}`, { cache: "no-store", ...init });
}

export async function deleteR2Object(key: string): Promise<void> {
  const res = await r2Fetch(key, { method: "DELETE" });
  if (!res.ok && res.status !== 404) throw new Error(`Suppression R2 impossible (${res.status}).`);
}

export type R2Object = { key: string; size: number; lastModified: string };

export async function listObjects(prefix = ""): Promise<R2Object[]> {
  const { client, bucketUrl } = r2();
  const objects: R2Object[] = [];
  let continuationToken: string | undefined;

  do {
    const url = new URL(bucketUrl);
    url.searchParams.set("list-type", "2");
    if (prefix) url.searchParams.set("prefix", prefix);
    if (continuationToken) url.searchParams.set("continuation-token", continuationToken);

    const res = await client.fetch(url, { method: "GET", cache: "no-store" });
    if (!res.ok) throw new Error(`Lecture du stockage impossible (R2 a répondu ${res.status}).`);
    const xml = await res.text();

    for (const [, entry] of xml.matchAll(/<Contents>([\s\S]*?)<\/Contents>/g)) {
      const key = entry.match(/<Key>(.*?)<\/Key>/)?.[1];
      if (!key) continue;
      objects.push({
        key,
        size: Number(entry.match(/<Size>(\d+)<\/Size>/)?.[1] ?? 0),
        lastModified: entry.match(/<LastModified>(.*?)<\/LastModified>/)?.[1] ?? "",
      });
    }
    continuationToken = xml.match(/<NextContinuationToken>(.+?)<\/NextContinuationToken>/)?.[1];
  } while (continuationToken);

  return objects;
}

export type BucketUsage = { usedBytes: number; objectCount: number };

export async function getBucketUsage(): Promise<BucketUsage> {
  const files = (await listObjects()).filter((o) => !o.key.startsWith(VIEWS_PREFIX));
  return { usedBytes: files.reduce((total, f) => total + f.size, 0), objectCount: files.length };
}
