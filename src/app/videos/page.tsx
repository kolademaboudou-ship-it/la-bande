import { Suspense } from "react";
import VideosContent from "@/components/videos/VideosContent";
import { getAllVideos } from "@/lib/videos";

export default async function VideosPage() {
  const videos = await getAllVideos();

  return (
    <Suspense>
      <VideosContent videos={videos} />
    </Suspense>
  );
}
