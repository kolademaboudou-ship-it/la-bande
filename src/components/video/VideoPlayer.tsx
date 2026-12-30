"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import type { VideoSource } from "@/lib/source";
import { embedUrl, thumbnailUrl } from "@/lib/source";
import { trackView } from "@/lib/track-view";
import { useMiniPlayer } from "@/lib/mini-player";
import { PlayIcon } from "@/components/ui/Icons";
import { PauseIcon, FitFillIcon, FullscreenIcon, MinimizeIcon, Spinner } from "./PlayerIcons";
import EndScreen, { type NextVideo } from "./EndScreen";

function fmt(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function VideoPlayer({
  slug, title, source, eventColor, eventName, customThumbnail, startTime, nextVideos = [],
}: {
  slug: string;
  title: string;
  source: VideoSource;
  eventColor: string;
  eventName: string;
  customThumbnail?: string;
  startTime?: number;
  nextVideos?: NextVideo[];
}) {
  const [state, setState] = useState<"idle" | "loading" | "playing" | "ended">(startTime != null ? "loading" : "idle");
  const [paused, setPaused] = useState(false);
  const [fill, setFill] = useState(false);
  const [controls, setControls] = useState(false);
  const [seekLabel, setSeekLabel] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const bufferRef = useRef<HTMLDivElement>(null);
  const thumbDotRef = useRef<HTMLDivElement>(null);
  const timeTextRef = useRef<HTMLSpanElement>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const tapTimer = useRef<ReturnType<typeof setTimeout>>(null);
  const tapCount = useRef(0);
  const tapSide = useRef<"left" | "right">("left");
  const wasPlaying = useRef(false);
  const timeRef = useRef(0);
  const router = useRouter();
  const { open: openMini, close: closeMini } = useMiniPlayer();
  const openMiniRef = useRef(openMini);
  openMiniRef.current = openMini;
  const thumb = thumbnailUrl(source, customThumbnail);
  const thumbRef = useRef(thumb);
  thumbRef.current = thumb;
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

  // Track view when auto-starting from ?t=
  useEffect(() => {
    if (startTime != null) {
      closeMini();
      trackView("videos", slug);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save to mini-player on unmount if was playing
  useEffect(() => {
    return () => {
      if (wasPlaying.current && source.type === "local") {
        openMiniRef.current({ slug, title, src: source.path, time: timeRef.current, eventColor, thumbnail: thumbRef.current ?? undefined });
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const scheduleHide = useCallback(() => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setControls(false), 3000);
  }, []);

  function play() {
    closeMini();
    setState("loading");
    trackView("videos", slug);
  }

  const seekedOnce = useRef(false);
  function handleCanPlay() {
    const v = videoRef.current;
    if (startTime != null && v && !seekedOnce.current) {
      seekedOnce.current = true;
      v.currentTime = startTime;
    }
    setState("playing");
  }

  // DOM-only progress updates — no React re-render
  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    timeRef.current = v.currentTime;
    const pct = (v.currentTime / v.duration) * 100;
    if (progressRef.current) progressRef.current.style.width = `${pct}%`;
    if (thumbDotRef.current) thumbDotRef.current.style.left = `${pct}%`;
    if (timeTextRef.current) timeTextRef.current.textContent = `${fmt(v.currentTime)} / ${fmt(v.duration)}`;
    if (bufferRef.current && v.buffered.length > 0) {
      bufferRef.current.style.width = `${(v.buffered.end(v.buffered.length - 1) / v.duration) * 100}%`;
    }
  }

  function handleSeek(e: React.MouseEvent<HTMLDivElement>) {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const percent = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    v.currentTime = percent * v.duration;
  }

  function minimize() {
    if (source.type !== "local") return;
    wasPlaying.current = false;
    openMini({ slug, title, src: source.path, time: timeRef.current, eventColor, thumbnail: thumb ?? undefined });
    router.push("/videos");
  }

  function togglePlay() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      v.play();
    } else {
      wasPlaying.current = false;
      v.pause();
    }
  }

  function handleVideoTap(e: React.MouseEvent<HTMLDivElement>) {
    e.stopPropagation();
    const rect = e.currentTarget.getBoundingClientRect();
    const side = e.clientX < rect.left + rect.width / 2 ? "left" : "right";
    tapCount.current++;
    tapSide.current = side;

    if (tapTimer.current) clearTimeout(tapTimer.current);
    tapTimer.current = setTimeout(() => {
      const count = tapCount.current;
      tapCount.current = 0;
      if (count === 1) {
        togglePlay();
        setControls(true);
        scheduleHide();
      } else if (count >= 2) {
        const v = videoRef.current;
        if (!v) return;
        const delta = (count - 1) * 10;
        if (tapSide.current === "right") {
          v.currentTime = Math.min(v.duration, v.currentTime + delta);
          setSeekLabel(`+${delta}s`);
        } else {
          v.currentTime = Math.max(0, v.currentTime - delta);
          setSeekLabel(`-${delta}s`);
        }
        setTimeout(() => setSeekLabel(null), 700);
        setControls(true);
        scheduleHide();
      }
    }, 300);
  }

  if (state !== "idle") {
    if (source.type === "local") {
      return (
        <div className={`relative w-full ${aspect} max-h-[70vh] rounded-[32px] overflow-hidden bg-dark`}>
          {state === "loading" && <Spinner />}
          <video
            ref={videoRef}
            playsInline
            autoPlay
            preload="auto"
            poster={thumb ?? undefined}
            onCanPlay={handleCanPlay}
            onTimeUpdate={handleTimeUpdate}
            onPlay={() => { setPaused(false); wasPlaying.current = true; }}
            onPause={() => setPaused(true)}
            onEnded={() => { wasPlaying.current = false; if (nextVideos.length > 0) setState("ended"); }}
            className={`absolute inset-0 w-full h-full ${fill ? "object-cover" : "object-contain"}`}
          >
            <source src={source.path} />
          </video>

          <div className="absolute inset-0 z-10" onClick={handleVideoTap} />

          {seekLabel && (
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-20 px-5 py-3 rounded-2xl bg-black/70 text-white text-2xl font-bold pointer-events-none">
              {seekLabel}
            </div>
          )}

          {state === "ended" && (
            <EndScreen videos={nextVideos} onReplay={() => {
              const v = videoRef.current;
              if (v) { v.currentTime = 0; v.play(); }
              setState("playing");
            }} />
          )}

          {(state === "playing" || state === "ended") && (
            <div className={`absolute bottom-0 left-0 right-0 z-20 bg-gradient-to-t from-black/70 to-transparent pt-10 pb-3 px-4 transition-opacity ${controls ? "opacity-100" : "opacity-0 lg:group-hover:opacity-100"}`}
              onMouseEnter={() => setControls(true)}
              onMouseLeave={() => setControls(false)}
            >
              <div className="relative h-[5px] hover:h-[7px] rounded-full bg-white/20 cursor-pointer mb-3 transition-all" onClick={handleSeek}>
                <div ref={bufferRef} className="absolute inset-y-0 left-0 rounded-full bg-white/30" style={{ width: 0 }} />
                <div ref={progressRef} className="absolute inset-y-0 left-0 rounded-full" style={{ width: 0, background: eventColor }} />
                <div ref={thumbDotRef} className="absolute top-1/2 -translate-y-1/2 w-[13px] h-[13px] rounded-full shadow-md" style={{ left: 0, marginLeft: -6, background: eventColor }} />
              </div>
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button type="button" onClick={togglePlay} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label={paused ? "Lire" : "Pause"}>
                    {paused ? <PlayIcon size={20} /> : <PauseIcon />}
                  </button>
                  <span ref={timeTextRef} className="text-white text-[13px] font-medium tabular-nums">0:00 / 0:00</span>
                </div>
                <div className="flex items-center gap-3">
                  <button type="button" onClick={() => setFill((f) => !f)} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label={fill ? "Ajuster" : "Remplir"}>
                    <FitFillIcon fill={fill} />
                  </button>
                  <button type="button" onClick={minimize} className="bg-transparent border-0 text-white cursor-pointer p-0" aria-label="Réduire">
                    <MinimizeIcon />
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
      <span className="w-24 h-24 rounded-full bg-dark flex items-center justify-center z-10" style={{ color: eventColor }}>
        <PlayIcon size={36} />
      </span>
      <span className="absolute left-5 right-5 bottom-[18px] font-heading font-black text-[26px] text-dark uppercase text-left">
        {eventName}
      </span>
    </button>
  );
}
