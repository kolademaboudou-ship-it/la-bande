import type { Video } from "../types";

export const momentsDetente: Video[] = [
  {
    slug: "personne-na-retrouve-les-cles",
    title: "Le jour où personne n'a retrouvé les clés",
    src: "https://www.youtube.com/watch?v=XXXXXXXXXXX",
    event: "moments-detente",
    date: "2026-10-26",
    people: ["koffi", "aicha", "romaric", "sena", "jojo"],
    duration: "9:47",
    featured: true,
    description: "Quatre heures de recherche, trois théories du complot.",
  },
  {
    slug: "karaoke-chez-aicha",
    title: "Karaoké : la note qui a fait fuir les voisins",
    src: "/videos/karaoke-chez-aicha.mp4", // fichier dans public/videos/
    thumbnail: "/miniatures/karaoke-chez-aicha.jpg",
    event: "moments-detente",
    date: "2026-11-02",
    people: ["aicha"],
  },
];
