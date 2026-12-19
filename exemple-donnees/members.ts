export const members = [
  { slug: "koffi", name: "Koffi", role: "Danseur auto-proclamé", color: "#C6FF3D", photo: "/membres/koffi.jpg" },
  { slug: "aicha", name: "Aïcha", role: "Voix (trop) puissante", color: "#FF4FA3" },
  { slug: "romaric", name: "Romaric", role: "Philosophe de minuit", color: "#4FD8FF" },
  { slug: "sena", name: "Sèna", role: "Toujours en train de filmer", color: "#FFB23F" },
  { slug: "jojo", name: "Jojo", role: "Champion des dérapages", color: "#B78CFF" },
] as const;

export type MemberSlug = (typeof members)[number]["slug"];
