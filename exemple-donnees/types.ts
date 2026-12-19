import type { EventSlug } from "./events";
import type { MemberSlug } from "./members";

export type Video = {
  slug: string; // sert d'URL : /videos/<slug>
  title: string;
  src: string; // lien YouTube, lien TikTok, ou fichier local "/videos/mon-fichier.mp4"
  event: EventSlug;
  date: string; // "AAAA-MM-JJ"
  people: MemberSlug[];
  duration?: string; // "0:42"
  thumbnail?: string; // "/miniatures/mon-image.jpg"
  description?: string;
  featured?: boolean; // true = vidéo culte sur l'accueil
};
