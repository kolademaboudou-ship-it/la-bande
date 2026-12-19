export const events = [
  { slug: "vodun-days", name: "Vodun Days", kind: "evenement", color: "#FFB23F" },
  { slug: "weloveya", name: "Weloveya", kind: "evenement", color: "#B78CFF" },
  { slug: "chill-and-groove", name: "Chill & Groove", kind: "evenement", color: "#4FD8FF" },
  { slug: "eat-and-drink", name: "Eat & Drink", kind: "evenement", color: "#F5E663" },
  { slug: "cotonou-barbecue", name: "Cotonou Barbecue", kind: "evenement", color: "#FF6B5A" },
  { slug: "chill-du-week-end", name: "Chill du week-end", kind: "entre-nous", color: "#C6FF3D" },
  { slug: "moments-detente", name: "Moments détente", kind: "entre-nous", color: "#7CF2B0" },
] as const;

export type EventSlug = (typeof events)[number]["slug"];
