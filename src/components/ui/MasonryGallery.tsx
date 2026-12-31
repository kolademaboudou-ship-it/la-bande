"use client";
/* eslint-disable @next/next/no-img-element */

import { useState, useCallback, useEffect } from "react";

const RATIOS = [
  "aspect-[3/4]",
  "aspect-[1/1]",
  "aspect-[4/5]",
  "aspect-[2/3]",
  "aspect-[5/4]",
  "aspect-[3/5]",
];

type Item = { src: string; type: "img" | "vid" };

export default function MasonryGallery({ slug, count, videos = 0 }: { slug: string; count: number; videos?: number }) {
  const base = `/membres/galerie/${slug}`;
  const items: Item[] = [
    ...Array.from({ length: count }, (_, i): Item => ({ src: `${base}/${i + 1}.jpg`, type: "img" })),
    ...Array.from({ length: videos }, (_, i): Item => ({ src: `${base}/v${i + 1}.mp4`, type: "vid" })),
  ];
  const total = items.length;
  const [open, setOpen] = useState(-1);

  const close = useCallback(() => setOpen(-1), []);
  const prev = useCallback(() => setOpen((i) => (i > 0 ? i - 1 : total - 1)), [total]);
  const next = useCallback(() => setOpen((i) => (i < total - 1 ? i + 1 : 0)), [total]);

  useEffect(() => {
    if (open < 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open, close, prev, next]);

  return (
    <>
      <div className="columns-2 sm:columns-3 lg:columns-4 gap-2 md:gap-3">
        {items.map((item, i) => (
          <button
            key={i}
            onClick={() => setOpen(i)}
            className={`mb-2 md:mb-3 break-inside-avoid group relative overflow-hidden rounded-[14px] md:rounded-[18px] block w-full border-0 p-0 cursor-pointer bg-surface2 ${RATIOS[i % RATIOS.length]}`}
          >
            {item.type === "img" ? (
              <img
                src={item.src}
                alt=""
                className="w-full h-full object-cover block transition-transform duration-300 group-hover:scale-[1.03]"
                loading="lazy"
              />
            ) : (
              <video
                src={item.src}
                muted
                playsInline
                preload="metadata"
                className="w-full h-full object-cover block"
              />
            )}
            {item.type === "vid" && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-black/50 flex items-center justify-center">
                  <svg viewBox="0 0 24 24" fill="white" className="w-5 h-5 ml-0.5"><polygon points="6,4 20,12 6,20" /></svg>
                </div>
              </div>
            )}
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors duration-300" />
          </button>
        ))}
      </div>

      {open >= 0 && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={close}>
          <button
            onClick={close}
            className="absolute top-4 right-4 z-10 text-white/80 hover:text-white text-2xl bg-white/10 hover:bg-white/20 rounded-full w-11 h-11 flex items-center justify-center border-0 cursor-pointer transition-colors"
            aria-label="Fermer"
          >
            &#x2715;
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prev(); }}
            className="absolute left-3 md:left-6 z-10 text-white/80 hover:text-white text-2xl bg-white/10 hover:bg-white/20 rounded-full w-11 h-11 flex items-center justify-center border-0 cursor-pointer transition-colors"
            aria-label="Précédent"
          >
            &#x2039;
          </button>
          {items[open].type === "img" ? (
            <img
              src={items[open].src}
              alt=""
              className="max-h-[85vh] max-w-[85vw] object-contain rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <video
              key={items[open].src}
              src={items[open].src}
              controls
              autoPlay
              playsInline
              className="max-h-[85vh] max-w-[85vw] rounded-xl"
              onClick={(e) => e.stopPropagation()}
            />
          )}
          <button
            onClick={(e) => { e.stopPropagation(); next(); }}
            className="absolute right-3 md:right-6 z-10 text-white/80 hover:text-white text-2xl bg-white/10 hover:bg-white/20 rounded-full w-11 h-11 flex items-center justify-center border-0 cursor-pointer transition-colors"
            aria-label="Suivant"
          >
            &#x203A;
          </button>
        </div>
      )}
    </>
  );
}
