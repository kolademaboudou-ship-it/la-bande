import { Suspense } from "react";
import VideosContent from "@/components/videos/VideosContent";
import { getAllVideos } from "@/lib/videos";
import { getViewCounts } from "@/lib/views";

export default async function VideosPage() {
  const [videos, views] = await Promise.all([getAllVideos(), getViewCounts()]);

  return (
    <Suspense>
      <VideosContent videos={videos} views={views} />
    </Suspense>
  );
}
