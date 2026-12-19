"use client";

import { useEffect, useRef, useState } from "react";

type Bubble = {
  name: string | null;
  color: string | null;
  side: "left" | "right";
  text: string;
};

const conversations: Bubble[][] = [
  [
    { name: "Vibrooo", color: "text-pink", side: "left", text: "On va aux Vodun Days ou pas ?" },
    { name: null, color: null, side: "right", text: "Évidemment. Je ramène la caméra 🎥" },
    { name: "Junior", color: "text-hl", side: "left", text: "Et ce week-end, c'est chez qui ?" },
    { name: "Papa", color: "text-[#B78CFF]", side: "right", text: "Chez moi. Ramenez la viande 🍖" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "Qui filme cette fois ? 😂" },
    { name: null, color: null, side: "right", text: "Stéphane, comme d'hab" },
    { name: "Junior", color: "text-hl", side: "left", text: "Préparez-vous, ça va être chaud 🔥" },
  ],
  [
    { name: "Junior", color: "text-hl", side: "left", text: "Weloveya samedi, qui est chaud ?" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "Moi je suis déjà prêt 💃" },
    { name: "Papa", color: "text-[#B78CFF]", side: "right", text: "On y va en combien ?" },
    { name: null, color: null, side: "right", text: "Toute la bande, comme toujours" },
    { name: "Junior", color: "text-hl", side: "left", text: "Faut qu'on filme le moment où Papa danse" },
    { name: "Papa", color: "text-[#B78CFF]", side: "right", text: "Vous êtes pas prêts 😤" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "On verra ça samedi 👀" },
  ],
  [
    { name: "Papa", color: "text-[#B78CFF]", side: "left", text: "Les gars, j'ai la vidéo d'hier" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "Envoie envoie envoie 🔥" },
    { name: null, color: null, side: "right", text: "Celle où Junior tombe ?" },
    { name: "Junior", color: "text-hl", side: "right", text: "Supprimez ça immédiatement 🙃" },
    { name: "Papa", color: "text-[#B78CFF]", side: "left", text: "Trop tard, c'est déjà sur TikTok" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "MORT DE RIRE 😂😂😂" },
    { name: "Junior", color: "text-hl", side: "right", text: "Je vous déteste tous" },
  ],
  [
    { name: "Vibrooo", color: "text-pink", side: "left", text: "Cotonou Barbecue ce soir ?" },
    { name: "Junior", color: "text-hl", side: "left", text: "Oui ! Qui ramène quoi ?" },
    { name: "Papa", color: "text-[#B78CFF]", side: "right", text: "Moi je gère les boissons 🍹" },
    { name: null, color: null, side: "right", text: "Stéphane s'occupe du feu" },
    { name: "Vibrooo", color: "text-pink", side: "left", text: "Et Frédéric filme tout comme d'hab" },
    { name: "Junior", color: "text-hl", side: "left", text: "On va encore faire des dégâts 🔥" },
    { name: "Papa", color: "text-[#B78CFF]", side: "right", text: "RDV à 19h, soyez pas en retard" },
  ],
];

function getConversationIndex(): number {
  const slot = Math.floor(Date.now() / (30 * 60 * 1000));
  return slot % conversations.length;
}

const TYPING_SPEED = 35;
const PAUSE_BETWEEN = 600;

export default function ChatBubbles() {
  const [convoIndex] = useState(getConversationIndex);
  const messages = conversations[convoIndex];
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
  }, [messages]);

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
  }, [started, activeIndex, charIndex, messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [activeIndex, charIndex]);

  return (
    <div ref={ref} className="w-full md:w-[33.3%]">
      <div ref={scrollRef} className="flex flex-col gap-2">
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
