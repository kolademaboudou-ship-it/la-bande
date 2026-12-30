"use client";

import { useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useMiniPlayer } from "@/lib/mini-player";
import { PlayIcon } from "@/components/ui/Icons";
import { PauseIcon } from "./PlayerIcons";

export default function MiniPlayer() {
  const { mini, close } = useMiniPlayer();
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !mini) return;
    v.currentTime = mini.time;
    v.play();
  }, [mini]);

  if (!mini) return null;

  function goToVideo() {
    if (!mini) return;
    const t = videoRef.current?.currentTime ?? mini.time;
    close();
    router.push(`/videos/${mini.slug}?t=${Math.floor(t)}`);
  }

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  }

  return (
    <div className="fixed bottom-[70px] md:bottom-6 right-4 z-50 flex items-center gap-0 rounded-2xl overflow-hidden shadow-2xl bg-dark border border-line/50 w-[340px] max-w-[calc(100vw-2rem)]">
      <button type="button" onClick={goToVideo} className="relative w-[120px] h-[68px] flex-none bg-black border-0 p-0 cursor-pointer">
        <video
          ref={videoRef}
          playsInline
          preload="auto"
          muted={false}
          className="w-full h-full object-cover"
        >
          <source src={mini.src} />
        </video>
      </button>

      <div className="flex-1 min-w-0 px-3 py-2 cursor-pointer" onClick={goToVideo}>
        <p className="m-0 text-white text-sm font-semibold truncate">{mini.title}</p>
        <p className="m-0 text-[12px] text-white/50 truncate">La Bande</p>
      </div>

      <div className="flex items-center gap-1 pr-3 flex-none">
        <button type="button" onClick={toggle} className="bg-transparent border-0 text-white cursor-pointer p-2" aria-label="Lecture/Pause">
          <PlayPauseToggle videoRef={videoRef} />
        </button>
        <button type="button" onClick={close} className="bg-transparent border-0 text-white/60 cursor-pointer p-2 hover:text-white" aria-label="Fermer">
          <CloseIcon />
        </button>
      </div>
    </div>
  );
}

function PlayPauseToggle({ videoRef }: { videoRef: React.RefObject<HTMLVideoElement | null> }) {
  const v = videoRef.current;
  const paused = v ? v.paused : true;
  return paused ? <PlayIcon size={18} /> : <PauseIcon />;
}

function CloseIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
