"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { useMiniPlayer } from "@/lib/mini-player";
import type { VideoSource } from "@/lib/source";
import type { NextVideo } from "./EndScreen";
import VideoPlayer from "./VideoPlayer";

type Props = {
  slug: string;
  title: string;
  source: VideoSource;
  eventColor: string;
  eventName: string;
  customThumbnail?: string;
  nextVideos?: NextVideo[];
};

function Inner(props: Props) {
  const searchParams = useSearchParams();
  const t = searchParams.get("t");
  const startTime = t ? parseInt(t, 10) : undefined;
  const { close } = useMiniPlayer();

  useEffect(() => { close(); }, [close]);

  return <VideoPlayer {...props} startTime={startTime} />;
}

export default function VideoPlayerWrapper(props: Props) {
  return (
    <Suspense>
      <Inner {...props} />
    </Suspense>
  );
}
