"use client";

import { useRef, useState, useEffect } from "react";
import type { VideoSource } from "@/lib/source";
import { embedUrl, thumbnailUrl } from "@/lib/source";
import { trackView } from "@/lib/track-view";
import { PlayIcon } from "@/components/ui/Icons";

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({
  slug,
  title,
  source,
  eventColor,
  eventName,
  customThumbnail,
}: {
  slug: string;
  title: string;
  source: VideoSource;
  eventColor: string;
  eventName: string;
  customThumbnail?: string;
}) {
  const [state, setState] = useState<"idle" | "loading" | "playing">("idle");
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [buffered, setBuffered] = useState(0);
  const [paused, setPaused] = useState(false);
  const [fill, setFill] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const thumb = thumbnailUrl(source, customThumbnail);
  const aspect = "aspect-[3/4] lg:aspect-video";

  useEffect(() => {
    if (state !== "playing" || !("mediaSession" in navigator)) return;
    const artwork = thumb ? [{ src: thumb, sizes: "512x512", type: "image/jpeg" }] : [];
    navigator.mediaSession.metadata = new MediaMetadata({ title, artist: eventName, artwork });
    navigator.mediaSession.setActionHandler("play", () => videoRef.current?.play());
    navigator.mediaSession.setActionHandler("pause", () => videoRef.current?.pause());
    return () => {
      navigator.mediaSession.metadata = null;
      navigator.mediaSession.setActionHandler("play", null);
      navigator.mediaSession.setActionHandler("pause", null);
    };
  }, [state, title, eventName, thumb]);

  function play() {
    setState("loading");
    trackView("videos", slug);
  }

  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress((v.currentTime / v.duration) * 100);
    setCurrentTime(v.currentTime);
    setDuration(v.duration);
    if (v.buffered.length > 0) {
      setBuffered((v.buffered.end(v.buffered.length - 1) / v.duration) * 100);
    }
  }

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = percent * v.duration;
  }

  function togglePip() {
    const v = videoRef.current;
    if (!v) return;
    if (document.pictureInPictureElement) {
      document.exitPictureInPicture();
    } else if (v.requestPictureInPicture) {
      v.requestPictureInPicture();
    }
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  }

  if (state !== "idle") {
    if (source.type === "local") {
      return (
        <div className={`relative w-full ${aspect} max-h-[70vh] rounded-[32px] overflow-hidden bg-dark group`}>
          {state === "loading" && <Spinner />}
          <video
            ref={videoRef}
            playsInline
            autoPlay
            preload="auto"
            poster={thumb ?? undefined}
            onCanPlay={() => setState("playing")}
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => setPaused(false)}
            onPause={() => setPaused(true)}
            onClick={togglePlay}
            className={`absolute inset-0 w-full h-full cursor-pointer ${fill ? "object-cover" : "object-contain"}`}
          >
            <source src={source.path} />
          </video>

          {/* Contrôles YouTube-style */}
          {state === "playing" && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent pt-10 pb-3 px-4 opacity-0 group-hover:opacity-100 transition-opacity">
              {/* Barre de progression */}
              <div className="relative h-[5px] hover:h-[7px] rounded-full bg-white/20 cursor-pointer mb-3 transition-all" onClick={handleSeek}>
                <div className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: `${buffered}%` }} />
                <div className="absolute inset-y-0 left-0 rounded-full" style={{ width: `${progress}%`, background: eventColor }} />
                <div className="absolute top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full shadow-md" style={{ left: `${progress}%`, marginLeft: -6, background: eventColor }} />
              </div>
              {/* Temps + contrôles */}
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={togglePlay} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label={paused ? "Lire" : "Pause"}>
                    {paused ? <PlayIcon size={20} /> : <PauseIcon />}
                  </button>
                  <span className="text-white text-[13px] font-medium tabular-nums">
                    {formatTime(currentTime)} / {formatTime(duration)}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setFill((f) => !f)} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label={fill ? "Ajuster" : "Remplir"}>
                    <FitFillIcon fill={fill} />
                  </button>
                  <button type="button" onClick={togglePip} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label="Mini-lecteur">
                    <PipIcon />
                  </button>
                  <button type="button" onClick={() => videoRef.current?.requestFullscreen()} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label="Plein écran">
                    <FullscreenIcon />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      );
    }
    return (
      <div className={`relative w-full ${aspect} max-h-[70vh] rounded-[32px] overflow-hidden`}>
        {state === "loading" && <Spinner />}
        <iframe
          src={`${embedUrl(source)}?autoplay=1`}
          className="absolute inset-0 w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          title="Lecteur vidéo"
          onLoad={() => setState("playing")}
        />
      </div>
    );
  }

  return (
    <button
      onClick={play}
      aria-label="Lire la vidéo"
      className={`relative w-full ${aspect} max-h-[70vh] rounded-[32px] overflow-hidden flex items-center justify-center cursor-pointer border-0 p-0`}
      style={{ background: eventColor }}
    >
      {thumb && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
      )}
      <span className="absolute top-[18px] left-[18px] px-[14px] py-2 rounded-full bg-dark text-[#F4F0FA] text-sm font-bold">
        {source.type === "youtube" ? "YouTube" : source.type === "tiktok" ? "TikTok" : "Vidéo"}
      </span>
      <span className="absolute top-[18px] right-[18px] px-3 py-2 rounded-full bg-[rgba(14,11,20,0.8)] text-[#F4F0FA] text-[13px]">
        Lecteur intégré
      </span>
      <span className="w-24 h-24 rounded-full bg-dark flex items-center justify-center z-10" style={{ color: eventColor }}>
        <PlayIcon size={36} />
      </span>
      <span className="absolute left-5 right-5 bottom-[18px] font-heading font-black text-[26px] text-dark uppercase text-left">
        {eventName}
      </span>
    </button>
  );
}

function Spinner() {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-dark/80">
      <div className="w-20 h-20 rounded-full border-[6px] border-white/20 border-t-white animate-spin" />
      <p className="text-white text-base font-semibold m-0">Chargement de la vidéo…</p>
    </div>
  );
}

function PauseIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <rect x={6} y={4} width={4} height={16} rx={1} />
      <rect x={14} y={4} width={4} height={16} rx={1} />
    </svg>
  );
}

function PipIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x={2} y={3} width={20} height={14} rx={2} />
      <rect x={12} y={9} width={8} height={6} rx={1} fill="currentColor" stroke="none" />
    </svg>
  );
}

function FitFillIcon({ fill }: { fill: boolean }) {
  if (fill) {
    return (
      <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
        <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
      </svg>
    );
  }
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
      <path d="M4 14h6v6M14 4h6v6M10 14l-7 7M21 3l-7 7" />
    </svg>
  );
}

function FullscreenIcon() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
      <path d="M8 3H5a2 2 0 00-2 2v3M21 8V5a2 2 0 00-2-2h-3M3 16v3a2 2 0 002 2h3M16 21h3a2 2 0 002-2v-3" />
    </svg>
  );
}
