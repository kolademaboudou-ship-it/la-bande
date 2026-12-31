import type { Video } from "@/data/types";
import { isEventSlug, isMemberSlug } from "./catalog";
import type { PublicationDetails, PublishInput } from "./publish-types";
import { parseSource } from "./source";

type ValidDetails = Pick<Video, "title" | "event" | "date" | "people" | "description">;

/** Renvoie les champs nettoyés, ou le message d'erreur à afficher. */
export function validateDetails(input: PublicationDetails): ValidDetails | string {
  const title = input.title.trim();
  if (!title || title.length > 120) return "Le titre doit faire entre 1 et 120 caractères.";
  if (!isEventSlug(input.event)) return "Choisis un événement de la liste.";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(input.date) || Number.isNaN(Date.parse(input.date))) {
    return "La date n'est pas valide.";
  }
  const people = [...new Set(input.people)];
  if (!people.every(isMemberSlug)) return "Un des membres choisis n'existe pas.";
  const description = input.description?.trim();
  if (description && description.length > 500) return "La description dépasse 500 caractères.";

  return { title, event: input.event, date: input.date, people, description: description || undefined };
}

export function validatePublication(input: PublishInput): Omit<Video, "slug"> | string {
  const details = validateDetails(input);
  if (typeof details === "string") return details;

  const isCarousel = input.src === "carrousel";

  if (isCarousel) {
    if (!input.images || input.images.length < 2) return "Un carrousel doit contenir au moins 2 images.";
    if (input.images.length > 20) return "20 images maximum par carrousel.";
    if (!input.images.every((p) => /^\/images\/[\w-]+\.(jpg|png|webp)$/.test(p))) return "Une des images est invalide.";
    return {
      ...details,
      src: "carrousel",
      thumbnail: input.images[0],
      images: input.images,
      sound: input.sound || undefined,
      imageDuration: input.imageDuration || 5,
    };
  }

  const isUploadedFile = /^\/videos\/[\w-]+\.(mp4|mov|webm)$/.test(input.src);
  if (!isUploadedFile) {
    try {
      if (parseSource(input.src).type === "local") return "Ce fichier vidéo n'a pas été envoyé par le site.";
    } catch (error) {
      return error instanceof Error ? error.message : "Lien non reconnu.";
    }
  }
  if (input.thumbnail && !/^\/miniatures\/[\w-]+\.jpg$/.test(input.thumbnail)) return "Miniature invalide.";
  if (input.duration && !/^\d{1,2}:\d{2}(:\d{2})?$/.test(input.duration)) return "Durée invalide.";

  return {
    ...details,
    src: input.src.trim(),
    duration: input.duration || undefined,
    thumbnail: input.thumbnail || undefined,
  };
}
