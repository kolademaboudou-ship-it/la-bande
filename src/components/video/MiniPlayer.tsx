"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useMiniPlayer } from "@/lib/mini-player";
import { PlayIcon } from "@/components/ui/Icons";
import { PauseIcon } from "./PlayerIcons";

export default function MiniPlayer() {
  const { mini, close } = useMiniPlayer();
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const [paused, setPaused] = useState(true);
  const [progress, setProgress] = useState(0);
  const [time, setTime] = useState("");
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const dragState = useRef<{ startX: number; startY: number; origX: number; origY: number; moved: boolean } | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || !mini) return;
    v.currentTime = mini.time;
    v.play();
  }, [mini]);

  useEffect(() => { setPos(null); }, [mini]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("button")) return;
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    dragState.current = { startX: e.clientX, startY: e.clientY, origX: rect.left, origY: rect.top, moved: false };
    el.setPointerCapture(e.pointerId);
  }, []);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const d = dragState.current;
    if (!d) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (!d.moved && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
    d.moved = true;
    const el = containerRef.current!;
    const w = el.offsetWidth, h = el.offsetHeight;
    const x = Math.max(0, Math.min(window.innerWidth - w, d.origX + dx));
    const y = Math.max(0, Math.min(window.innerHeight - h, d.origY + dy));
    setPos({ x, y });
  }, []);

  const onPointerUp = useCallback((e: React.PointerEvent) => {
    containerRef.current?.releasePointerCapture(e.pointerId);
    dragState.current = null;
  }, []);

  function handleTimeUpdate() {
    const v = videoRef.current;
    if (!v || !v.duration) return;
    setProgress((v.currentTime / v.duration) * 100);
    const m = Math.floor(v.currentTime / 60);
    const s = Math.floor(v.currentTime % 60);
    setTime(`${m}:${s.toString().padStart(2, "0")}`);
  }

  if (!mini) return null;

  function goToVideo() {
    if (!mini || dragState.current?.moved) return;
    const t = videoRef.current?.currentTime ?? mini.time;
    close();
    router.push(`/videos/${mini.slug}?t=${Math.floor(t)}`);
  }

  function toggle() {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  }

  const style: React.CSSProperties = pos
    ? { position: "fixed", left: pos.x, top: pos.y, right: "auto", bottom: "auto" }
    : {};

  return (
    <div
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      style={{ ...style, touchAction: "none", cursor: dragState.current?.moved ? "grabbing" : "grab" }}
      className="fixed bottom-[70px] md:bottom-6 right-4 z-50 w-[380px] max-w-[calc(100vw-2rem)] rounded-2xl overflow-hidden shadow-[0_8px_32px_rgba(0,0,0,0.5)] border border-white/10 select-none"
    >
      <div className="h-1 bg-white/5 cursor-pointer" onClick={(e) => {
        const v = videoRef.current;
        if (!v || !v.duration) return;
        const rect = e.currentTarget.getBoundingClientRect();
        v.currentTime = ((e.clientX - rect.left) / rect.width) * v.duration;
      }}>
        <div className="h-full transition-[width] duration-200" style={{ width: `${progress}%`, background: mini.eventColor }} />
      </div>

      <div className="grid grid-cols-1 gap-2 bg-[#1a1424]/95 backdrop-blur-xl">
        <button type="button" onClick={goToVideo} className="relative w-full h-48 flex-none bg-black border-0 p-0 cursor-pointer overflow-hidden">
          {mini.thumbnail && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mini.thumbnail} alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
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

        <div className="flex p-2">
          <div className="flex-1 min-w-0 px-3 cursor-pointer" onClick={goToVideo}>
            <p className="m-0 text-white text-[13px] font-bold truncate leading-tight">{mini.title}</p>
            <p className="m-0 text-[11px] text-white/35 mt-0.5 tabular-nums">{time || "0:00"}</p>
          </div>
          <button type="button" onClick={toggle} className="bg-transparent border-0 text-white cursor-pointer w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors" aria-label={paused ? "Lire" : "Pause"}>
            {paused ? <PlayIcon size={22} /> : <PauseIcon />}
          </button>
          <button type="button" onClick={close} className="bg-transparent border-0 text-white/30 cursor-pointer w-11 h-11 flex items-center justify-center rounded-full hover:bg-white/10 hover:text-white transition-colors mr-1" aria-label="Fermer">
            <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
