import type { Metadata } from "next";
import { Unbounded, Inter } from "next/font/google";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import WhatsAppFab from "@/components/layout/WhatsAppFab";
import Providers from "@/components/layout/Providers";
import "./globals.css";

const unbounded = Unbounded({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-unbounded",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "La Bande — On chill. On danse. On filme tout.",
  description:
    "Les vidéos fun de la bande au Bénin. Vodun Days, Weloveya, Chill & Groove et plus.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="fr"
      className={`${unbounded.variable} ${inter.variable} overflow-x-hidden`}
      suppressHydrationWarning
    >
      <body className="min-h-dvh flex flex-col bg-bg text-text font-body relative overflow-x-hidden">
        <Providers>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <WhatsAppFab />
        </Providers>
      </body>
    </html>
  );
}
