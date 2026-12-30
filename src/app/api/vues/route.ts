import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import { isEventSlug } from "@/lib/catalog";
import { getVideo } from "@/lib/videos";
import { recordView } from "@/lib/views";

const VISITOR_COOKIE = "la-bande-visiteur";
const ONE_YEAR_SECONDS = 365 * 24 * 60 * 60;
const UUID_PATTERN = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

async function visitorId(): Promise<string> {
  const store = await cookies();
  const known = store.get(VISITOR_COOKIE)?.value;
  const id = known && UUID_PATTERN.test(known) ? known : randomUUID();
  store.set(VISITOR_COOKIE, id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: ONE_YEAR_SECONDS,
    path: "/",
  });
  return id;
}

async function recordFor(kind: unknown, slug: unknown): Promise<boolean> {
  if (kind === "evenements" && isEventSlug(slug)) {
    await recordView("evenements", slug, await visitorId());
    return true;
  }
  if (kind === "videos" && typeof slug === "string") {
    const video = await getVideo(slug);
    if (!video) return false;
    const visitor = await visitorId();
    await Promise.all([recordView("videos", video.slug, visitor), recordView("evenements", video.event, visitor)]);
    return true;
  }
  return false;
}

export async function POST(request: Request) {
  const fetchSite = request.headers.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin") return new Response(null, { status: 403 });

  const body = (await request.json().catch(() => null)) as { kind?: unknown; slug?: unknown } | null;
  try {
    const recorded = await recordFor(body?.kind, body?.slug);
    return new Response(null, { status: recorded ? 204 : 400 });
  } catch (error) {
    console.error("Vue non enregistrée.", error);
    return new Response(null, { status: 503 });
  }
}
