"use client";

import { createContext, useContext, useState, useCallback } from "react";

export interface MiniPlayerState {
  slug: string;
  title: string;
  src: string;
  time: number;
  eventColor: string;
  thumbnail?: string;
}

interface MiniPlayerCtx {
  mini: MiniPlayerState | null;
  open: (s: MiniPlayerState) => void;
  close: () => void;
}

const Ctx = createContext<MiniPlayerCtx>({ mini: null, open: () => {}, close: () => {} });

export function MiniPlayerProvider({ children }: { children: React.ReactNode }) {
  const [mini, setMini] = useState<MiniPlayerState | null>(null);
  const open = useCallback((s: MiniPlayerState) => setMini(s), []);
  const close = useCallback(() => setMini(null), []);
  return <Ctx.Provider value={{ mini, open, close }}>{children}</Ctx.Provider>;
}

export function useMiniPlayer() {
  return useContext(Ctx);
}
