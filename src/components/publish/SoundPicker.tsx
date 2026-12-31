"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/data/site";
import { getSounds, type Sound } from "@/app/publier/sons/actions";

type PickedSound = { id: string; path: string; start: number; end: number };

function formatDur(sec: number) {
  const m = Math.floor(sec / 60);
  const ss = Math.round(sec % 60);
  return `${m}:${String(ss).padStart(2, "0")}`;
}

function TrimSlider({
  duration,
  start,
  end,
  audioUrl,
  onChange,
}: {
  duration: number;
  start: number;
  end: number;
  audioUrl: string;
  onChange: (s: number, e: number) => void;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState(0);
  const rafRef = useRef<number>(0);
  const dragRef = useRef<{ type: "start" | "end" | "region"; originX: number; s: number; e: number } | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  const startRef = useRef(start);
  startRef.current = start;
  const endRef = useRef(end);
  endRef.current = end;

  function togglePlay() {
    if (playing) {
      audioRef.current?.pause();
      setPlaying(false);
      cancelAnimationFrame(rafRef.current);
      return;
    }
    const audio = new Audio(audioUrl);
    audio.currentTime = start;
    audioRef.current = audio;
    setPlaying(true);
    audio.play();
    const tick = () => {
      if (!audio.paused) {
        setPlayhead(audio.currentTime);
        if (audio.currentTime >= end) { audio.pause(); setPlaying(false); return; }
        rafRef.current = requestAnimationFrame(tick);
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    audio.onended = () => { setPlaying(false); cancelAnimationFrame(rafRef.current); };
  }

  useEffect(() => () => { audioRef.current?.pause(); cancelAnimationFrame(rafRef.current); }, []);

  useEffect(() => {
    function getX(e: TouchEvent | MouseEvent) {
      return "touches" in e ? e.touches[0].clientX : e.clientX;
    }
    function onMove(e: TouchEvent | MouseEvent) {
      const d = dragRef.current;
      if (!d || !trackRef.current) return;
      e.preventDefault();
      const rect = trackRef.current.getBoundingClientRect();
      const secPerPx = duration / rect.width;
      const dx = getX(e) - d.originX;
      const delta = Math.round(dx * secPerPx);
      const s = startRef.current;
      const en = endRef.current;

      if (d.type === "start") {
        onChangeRef.current(Math.max(0, Math.min(en - 1, d.s + delta)), en);
      } else if (d.type === "end") {
        onChangeRef.current(s, Math.max(s + 1, Math.min(duration, d.e + delta)));
      } else {
        const len = d.e - d.s;
        const ns = Math.max(0, Math.min(duration - len, d.s + delta));
        onChangeRef.current(ns, ns + len);
      }
    }
    function onUp() { dragRef.current = null; }
    document.addEventListener("touchmove", onMove, { passive: false });
    document.addEventListener("mousemove", onMove);
    document.addEventListener("touchend", onUp);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("touchmove", onMove);
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("touchend", onUp);
      document.removeEventListener("mouseup", onUp);
    };
  }, [duration]);

  function beginDrag(clientX: number, type: "start" | "end" | "region") {
    dragRef.current = { type, originX: clientX, s: start, e: end };
  }

  const leftPct = (start / duration) * 100;
  const widthPct = ((end - start) / duration) * 100;
  const playPct = playing ? ((playhead - start) / (end - start)) * 100 : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-3">
        <button type="button" onClick={togglePlay} className="w-8 h-8 rounded-full bg-surface2 border-0 flex items-center justify-center cursor-pointer text-text flex-none">
          {playing ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
          )}
        </button>
        <span className="text-xs text-muted tabular-nums">{formatDur(start)}</span>
        <div className="flex-1 text-center text-xs font-semibold text-hl">{formatDur(end - start)}</div>
        <span className="text-xs text-muted tabular-nums">{formatDur(end)}</span>
      </div>

      {/* Waveform-style track */}
      <div ref={trackRef} className="relative h-14 rounded-xl bg-surface2 overflow-hidden select-none" style={{ touchAction: "none" }}>
        {/* Inactive zones */}
        <div className="absolute inset-y-0 left-0 bg-bg/60 pointer-events-none" style={{ width: `${leftPct}%` }} />
        <div className="absolute inset-y-0 right-0 bg-bg/60 pointer-events-none" style={{ width: `${100 - leftPct - widthPct}%` }} />

        {/* Fake waveform bars */}
        <div className="absolute inset-0 flex items-center justify-around px-1 opacity-30 pointer-events-none">
          {Array.from({ length: 60 }, (_, i) => {
            const h = 20 + Math.sin(i * 0.7) * 15 + Math.cos(i * 1.3) * 10;
            return <div key={i} className="w-[2px] rounded-full bg-text" style={{ height: `${h}%` }} />;
          })}
        </div>

        {/* Selected region (draggable) */}
        <div
          className="absolute inset-y-0 border-y-2 border-hl/60 cursor-grab active:cursor-grabbing"
          style={{ left: `${leftPct}%`, width: `${widthPct}%`, touchAction: "none" }}
          onTouchStart={(e) => { e.stopPropagation(); beginDrag(e.touches[0].clientX, "region"); }}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); beginDrag(e.clientX, "region"); }}
        >
          {playing && (
            <div className="absolute top-0 bottom-0 w-0.5 bg-text pointer-events-none" style={{ left: `${playPct}%` }} />
          )}
        </div>

        {/* Left handle */}
        <div
          className="absolute inset-y-0 w-8 cursor-col-resize flex items-center justify-center z-10"
          style={{ left: `calc(${leftPct}% - 16px)`, touchAction: "none" }}
          onTouchStart={(e) => { e.stopPropagation(); beginDrag(e.touches[0].clientX, "start"); }}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); beginDrag(e.clientX, "start"); }}
        >
          <div className="w-1.5 h-8 rounded-full bg-hl" />
        </div>

        {/* Right handle */}
        <div
          className="absolute inset-y-0 w-8 cursor-col-resize flex items-center justify-center z-10"
          style={{ left: `calc(${leftPct + widthPct}% - 16px)`, touchAction: "none" }}
          onTouchStart={(e) => { e.stopPropagation(); beginDrag(e.touches[0].clientX, "end"); }}
          onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); beginDrag(e.clientX, "end"); }}
        >
          <div className="w-1.5 h-8 rounded-full bg-hl" />
        </div>
      </div>
    </div>
  );
}

export default function SoundPicker({
  code,
  value,
  onChange,
}: {
  code: string;
  value: PickedSound | null;
  onChange: (s: PickedSound | null) => void;
}) {
  const [sounds, setSounds] = useState<Sound[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!code) return;
    getSounds(code).then((res) => {
      if (res.ok) setSounds(res.value);
      setLoaded(true);
    });
  }, [code]);

  function stopPlayback() {
    audioRef.current?.pause();
    audioRef.current = null;
    setPlayingId(null);
  }

  function togglePreview(s: Sound) {
    if (playingId === s.id) { stopPlayback(); return; }
    stopPlayback();
    const audio = new Audio(`${site.mediaUrl}${s.path}`);
    audio.play();
    audio.onended = () => setPlayingId(null);
    audioRef.current = audio;
    setPlayingId(s.id);
  }

  function select(s: Sound) {
    stopPlayback();
    onChange({ id: s.id, path: s.path, start: 0, end: s.duration });
  }

  if (!code) return <p className="text-sm text-muted m-0">Entre le code pour voir les sons.</p>;
  if (!loaded) return <p className="text-sm text-muted m-0">Chargement des sons…</p>;
  if (sounds.length === 0) {
    return <p className="text-sm text-muted m-0">Aucun son disponible. <a href="/publier/sons" className="text-hl underline">Ajouter des sons</a></p>;
  }

  const selected = value ? sounds.find((s) => s.id === value.id) : null;

  return (
    <div className="flex flex-col gap-3">
      {selected && value ? (
        <div className="flex flex-col gap-3 p-4 rounded-2xl bg-hl/10 border border-hl/30">
          <div className="flex items-center gap-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-hl flex-none"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{selected.name}</div>
            </div>
            <button type="button" onClick={() => { stopPlayback(); onChange(null); }} className="text-xs text-faint hover:text-pink font-semibold bg-transparent border-0 cursor-pointer">
              Retirer
            </button>
          </div>
          <TrimSlider
            duration={selected.duration}
            start={value.start}
            end={value.end}
            audioUrl={`${site.mediaUrl}${selected.path}`}
            onChange={(s, e) => onChange({ ...value, start: s, end: e })}
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
          {sounds.map((s) => (
            <div
              key={s.id}
              role="button"
              tabIndex={0}
              onClick={() => select(s)}
              onKeyDown={(e) => { if (e.key === "Enter") select(s); }}
              className="flex items-center gap-2 p-3 rounded-xl bg-surface2/50 border border-line/50 cursor-pointer text-left hover:border-hl/50 transition-colors"
            >
              <button type="button" onClick={(e) => { e.stopPropagation(); togglePreview(s); }} className="w-8 h-8 rounded-full bg-surface border-0 flex items-center justify-center cursor-pointer text-text flex-none" aria-label={`Écouter ${s.name}`}>
                {playingId === s.id ? (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>
                ) : (
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><polygon points="5,3 19,12 5,21"/></svg>
                )}
              </button>
              <div className="min-w-0 flex-1">
                <div className="text-xs font-semibold truncate text-text">{s.name}</div>
                <div className="text-[11px] text-muted">{formatDur(s.duration)}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
