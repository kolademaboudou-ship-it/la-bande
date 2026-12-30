"use client";

import { useRef, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useMiniPlayer } from "@/lib/mini-player";
import { PlayIcon } from "@/components/ui/Icons";
import { PauseIcon } from "./PlayerIcons";

export default function MiniPlayer() {
  const { mini, close } = useMiniPlayer();
  const videoRef = useRef<HTMLVideoElement>(null);
  const router = useRouter();
  const [paused, setPaused] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !mini) return;
    v.currentTime = mini.time;
    v.play();
  }, [mini]);

  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress((v.currentTime / v.duration) * 100);
  }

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
    <div className="fixed bottom-[70px] md:bottom-6 right-4 z-50 rounded-2xl overflow-hidden shadow-2xl bg-dark/95 backdrop-blur-md border border-line/30 w-[360px] max-w-[calc(100vw-2rem)]">
      {/* Barre de progression en haut */}
      <div className="h-[3px] bg-white/10">
        <div className="h-full transition-all" style={{ width: `${progress}%`, background: mini.eventColor }} />
      </div>

      <div className="flex items-center gap-0">
        {/* Miniature vidéo */}
        <button type="button" onClick={goToVideo} className="relative w-[100px] h-[72px] flex-none bg-black border-0 p-0 cursor-pointer overflow-hidden">
          {mini.thumbnail ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mini.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover" />
          ) : (
            <div className="absolute inset-0" style={{ background: mini.eventColor }} />
          )}
          <video
            ref={videoRef}
            playsInline
            preload="auto"
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            className="absolute inset-0 w-full h-full object-cover"
          >
            <source src={mini.src} />
          </video>
        </button>

        {/* Titre */}
        <div className="flex-1 min-w-0 px-3 py-2 cursor-pointer" onClick={goToVideo}>
          <p className="m-0 text-white text-[13px] font-bold truncate leading-tight">{mini.title}</p>
          <p className="m-0 text-[11px] text-white/40 truncate mt-0.5">La Bande</p>
        </div>

        {/* Contrôles */}
        <div className="flex items-center gap-0 pr-2 flex-none">
          <button type="button" onClick={toggle} className="bg-transparent border-0 text-white cursor-pointer w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10" aria-label={paused ? "Lire" : "Pause"}>
            {paused ? <PlayIcon size={20} /> : <PauseIcon />}
          </button>
          <button type="button" onClick={close} className="bg-transparent border-0 text-white/40 cursor-pointer w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 hover:text-white" aria-label="Fermer">
            <CloseIcon />
          </button>
        </div>
      </div>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" aria-hidden="true">
      <path d="M18 6L6 18M6 6l12 12" />
    </svg>
  );
}
