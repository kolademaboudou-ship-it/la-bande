"use client";

import { ThemeProvider } from "next-themes";
import { MiniPlayerProvider } from "@/lib/mini-player";
import MiniPlayer from "@/components/video/MiniPlayer";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <MiniPlayerProvider>
        {children}
        <MiniPlayer />
      </MiniPlayerProvider>
    </ThemeProvider>
  );
}
