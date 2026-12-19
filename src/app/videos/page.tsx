import { Suspense } from "react";
import VideosContent from "@/components/videos/VideosContent";

export default function VideosPage() {
  return (
    <Suspense>
      <VideosContent />
    </Suspense>
  );
}
