"use client";

import { useEffect, useRef, useState } from "react";
import { mediaUrl } from "@/lib/source";
import { site } from "@/data/site";
import type { VideoSound } from "@/data/types";

export default function CarouselPlayer({
  images,
  sound,
  imageDuration = 5,
  eventColor,
}: {
  images: string[];
  sound?: VideoSound;
  imageDuration?: number;
  eventColor: string;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);

  function finish() {
    clearInterval(timerRef.current!);
    audioRef.current?.pause();
    audioRef.current = null;
    setPlaying(false);
    setFinished(true);
    setIndex(0);
  }

  function stop() {
    clearInterval(timerRef.current!);
    audioRef.current?.pause();
    setPlaying(false);
  }

  function startTimer() {
    clearInterval(timerRef.current!);
    timerRef.current = setInterval(() => {
      setIndex((i) => (i + 1) % images.length);
    }, imageDuration * 1000);
  }

  function start() {
    setStarted(true);
    setPlaying(true);
    setFinished(false);
    setIndex(0);

    if (sound) {
      const audio = new Audio(`${site.mediaUrl}${sound.path}`);
      audio.currentTime = sound.start ?? 0;
      audio.play().catch(() => {});
      audioRef.current = audio;

      const endTime = sound.end ?? (audio.duration || Infinity);
      audio.addEventListener("timeupdate", () => {
        if (audio.currentTime >= endTime) finish();
      });
      audio.addEventListener("ended", finish);
    }

    startTimer();
  }

  function toggle() {
    if (!started || finished) { start(); return; }
    if (playing) {
      stop();
    } else {
      audioRef.current?.play();
      setPlaying(true);
      startTimer();
    }
  }

  useEffect(() => () => {
    clearInterval(timerRef.current!);
    audioRef.current?.pause();
  }, []);

  const imgSrc = mediaUrl(images[index]);

  return (
    <div className="relative w-full aspect-[3/4] lg:aspect-video max-h-[70vh] rounded-[32px] overflow-hidden bg-dark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={imgSrc}
        alt=""
        className="absolute inset-0 w-full h-full object-contain transition-opacity duration-500"
        style={{ background: eventColor }}
      />

      {/* Progress dots */}
      <div className="absolute top-4 left-4 right-4 flex gap-1 z-10">
        {images.map((_, i) => (
          <div key={i} className="flex-1 h-1 rounded-full overflow-hidden bg-white/30">
            <div
              className={`h-full rounded-full ${i < index ? "bg-white" : i === index ? "bg-white" : ""}`}
              style={i === index && playing ? { width: "100%", animation: `carousel-progress ${imageDuration}s linear` } : { width: i <= index ? "100%" : "0%" }}
            />
          </div>
        ))}
      </div>

      {/* Play/pause/replay overlay */}
      <button
        type="button"
        onClick={toggle}
        className="absolute inset-0 w-full h-full border-0 bg-transparent cursor-pointer z-10"
        aria-label={finished ? "Rejouer" : playing ? "Pause" : "Lire"}
      >
        {(!started || finished) && (
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-3">
            <span className="w-20 h-20 rounded-full bg-dark/80 flex items-center justify-center">
              {finished ? (
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10"/></svg>
              ) : (
                <svg width="32" height="32" viewBox="0 0 24 24" fill="white"><polygon points="5,3 19,12 5,21"/></svg>
              )}
            </span>
            {finished && <span className="text-white text-sm font-bold">Rejouer</span>}
          </span>
        )}
      </button>

      {/* Nav arrows */}
      {started && (
        <>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIndex((i) => Math.max(0, i - 1)); }}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-dark/50 border-0 flex items-center justify-center cursor-pointer text-white z-20"
            aria-label="Image précédente"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6"/></svg>
          </button>
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); setIndex((i) => Math.min(images.length - 1, i + 1)); }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-dark/50 border-0 flex items-center justify-center cursor-pointer text-white z-20"
            aria-label="Image suivante"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"/></svg>
          </button>
        </>
      )}

      {/* Counter */}
      <div className="absolute bottom-4 right-4 px-3 py-1 rounded-full bg-dark/60 text-white text-xs font-semibold z-10">
        {index + 1} / {images.length}
      </div>

      <style>{`
        @keyframes carousel-progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}
