import { AwsClient } from "aws4fetch";

const UPLOAD_URL_LIFETIME_SECONDS = 600;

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

export type BucketUsage = { usedBytes: number; objectCount: number };

export async function getBucketUsage(): Promise<BucketUsage> {
  const { client, bucketUrl } = r2();
  let usedBytes = 0;
  let objectCount = 0;
  let continuationToken: string | undefined;

  do {
    const url = new URL(bucketUrl);
    url.searchParams.set("list-type", "2");
    if (continuationToken) url.searchParams.set("continuation-token", continuationToken);

    const res = await client.fetch(url, { method: "GET", cache: "no-store" });
    const xml = await res.text();

    for (const match of xml.matchAll(/<Size>(\d+)<\/Size>/g)) {
      usedBytes += Number(match[1]);
      objectCount++;
    }

    const tokenMatch = xml.match(/<NextContinuationToken>(.+?)<\/NextContinuationToken>/);
    continuationToken = tokenMatch ? tokenMatch[1] : undefined;
  } while (continuationToken);

  return { usedBytes, objectCount };
}
