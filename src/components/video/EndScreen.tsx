"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { parseSource, thumbnailUrl } from "@/lib/source";
import { getEvent } from "@/lib/queries";
import type { EventSlug } from "@/data/events";
import { PlayIcon } from "@/components/ui/Icons";

export type NextVideo = {
  slug: string;
  title: string;
  src: string;
  event: EventSlug;
  thumbnail?: string;
};

const COUNTDOWN = 5;

export default function EndScreen({ videos, onReplay }: { videos: NextVideo[]; onReplay: () => void }) {
  const router = useRouter();
  const [seconds, setSeconds] = useState(COUNTDOWN);
  const timerRef = useRef<ReturnType<typeof setInterval>>(null);
  const autoSlug = useRef(videos[Math.floor(Math.random() * videos.length)]?.slug);

  useEffect(() => {
    if (!autoSlug.current) return;
    timerRef.current = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          clearInterval(timerRef.current!);
          router.push(`/videos/${autoSlug.current}?t=0`);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [router]);

  function cancel() {
    if (timerRef.current) clearInterval(timerRef.current);
    setSeconds(-1);
  }

  return (
    <div className="absolute inset-0 z-30 bg-black/85 flex flex-col items-center justify-center gap-5 px-4">
      {/* Replay */}
      <button
        type="button"
        onClick={onReplay}
        className="w-16 h-16 rounded-full bg-white/15 hover:bg-white/25 border-0 text-white cursor-pointer flex items-center justify-center transition-colors"
        aria-label="Rejouer"
      >
        <svg width={28} height={28} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M1 4v6h6" />
          <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
        </svg>
      </button>
      <span className="text-white/60 text-xs font-bold uppercase tracking-widest">Rejouer</span>

      {/* Suggestions */}
      <div className="flex gap-3 mt-2 w-full max-w-md justify-center">
        {videos.map((v) => {
          const source = parseSource(v.src);
          const thumb = thumbnailUrl(source, v.thumbnail);
          const event = getEvent(v.event);
          const isAuto = v.slug === autoSlug.current && seconds > 0;
          return (
            <button
              key={v.slug}
              type="button"
              onClick={() => {
                cancel();
                router.push(`/videos/${v.slug}?t=0`);
              }}
              className="relative flex-1 max-w-[140px] rounded-2xl overflow-hidden border-0 p-0 cursor-pointer group"
              style={{ outline: isAuto ? `3px solid ${event.color}` : "none" }}
            >
              <div className="aspect-[3/4] bg-surface2 relative">
                {thumb ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={thumb} alt="" className="absolute inset-0 w-full h-full object-cover" />
                ) : (
                  <div className="absolute inset-0" style={{ background: event.color }} />
                )}
                <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <PlayIcon size={24} />
                </div>
                {isAuto && (
                  <div className="absolute top-2 right-2 w-8 h-8 rounded-full bg-black/70 text-white text-sm font-bold flex items-center justify-center">
                    {seconds}
                  </div>
                )}
              </div>
              <div className="p-2 bg-surface text-left">
                <p className="m-0 text-[11px] font-bold text-text leading-tight line-clamp-2">{v.title}</p>
              </div>
            </button>
          );
        })}
      </div>

      {seconds > 0 && (
        <button
          type="button"
          onClick={cancel}
          className="text-white/40 text-xs bg-transparent border-0 cursor-pointer hover:text-white/70 transition-colors"
        >
          Annuler la lecture auto
        </button>
      )}
    </div>
  );
}
