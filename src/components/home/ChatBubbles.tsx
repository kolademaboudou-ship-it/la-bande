"use client";

import { useEffect, useRef, useState } from "react";

const messages = [
  { name: "Vibrooo", color: "text-pink", side: "left" as const, text: "On va aux Vodun Days ou pas ?" },
  { name: null, color: null, side: "right" as const, text: "Évidemment. Je ramène la caméra 🎥" },
  { name: "Junior", color: "text-hl", side: "left" as const, text: "Et ce week-end, c'est chez qui ?" },
  { name: "Papa", color: "text-[#B78CFF]", side: "right" as const, text: "Chez moi. Ramenez la viande 🍖" },
  { name: "Vibrooo", color: "text-pink", side: "left" as const, text: "Qui filme cette fois ? 😂" },
  { name: null, color: null, side: "right" as const, text: "Stéphane, comme d'hab" },
  { name: "Junior", color: "text-hl", side: "left" as const, text: "Préparez-vous, ça va être chaud 🔥" },
];

const TYPING_SPEED = 35;
const PAUSE_BETWEEN = 600;

export default function ChatBubbles() {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [charIndex, setCharIndex] = useState(0);
  const [started, setStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) {
      setActiveIndex(messages.length - 1);
      setCharIndex(messages[messages.length - 1].text.length);
      return;
    }
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          obs.disconnect();
          setTimeout(() => {
            setStarted(true);
            setActiveIndex(0);
          }, 400);
        }
      },
      { threshold: 0.2 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!started || activeIndex < 0 || activeIndex >= messages.length) return;
    const msg = messages[activeIndex];
    if (charIndex >= msg.text.length) {
      if (activeIndex < messages.length - 1) {
        const t = setTimeout(() => {
          setActiveIndex((i) => i + 1);
          setCharIndex(0);
        }, PAUSE_BETWEEN);
        return () => clearTimeout(t);
      }
      return;
    }
    const t = setTimeout(() => setCharIndex((c) => c + 1), TYPING_SPEED);
    return () => clearTimeout(t);
  }, [started, activeIndex, charIndex]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeIndex, charIndex]);

  return (
    <div ref={ref} className="w-full md:w-[33.3%]">
      <div
        ref={scrollRef}
        className="flex flex-col gap-2 max-h-[260px] md:max-h-[360px] overflow-y-auto hide-scrollbar"
      >
        {messages.map((b, i) => {
          if (i > activeIndex) return null;
          const isActive = i === activeIndex;
          const text = isActive ? b.text.slice(0, charIndex) : b.text;
          const isTyping = isActive && charIndex < b.text.length;
          return (
            <div
              key={i}
              className={`max-w-[85%] px-[14px] py-[10px] text-sm ${
                b.side === "left"
                  ? "self-start rounded-[16px_16px_16px_4px] bg-surface2"
                  : "self-end rounded-[16px_16px_4px_16px] bg-wagreen text-dark font-medium"
              }`}
            >
              {b.name && (
                <>
                  <b className={b.color!}>{b.name}</b>
                  <br />
                </>
              )}
              {text}
              {isTyping && (
                <span className="inline-block w-[2px] h-[1em] bg-current align-text-bottom animate-pulse ml-[1px]" />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
