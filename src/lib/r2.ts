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
