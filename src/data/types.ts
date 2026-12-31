import type { EventSlug } from "./events";
import type { MemberSlug } from "./members";

export type VideoSound = {
  id: string;
  path: string;
  start?: number;
  end?: number;
};

export type Video = {
  slug: string;
  title: string;
  src: string;
  event: EventSlug;
  date: string;
  people: MemberSlug[];
  duration?: string;
  thumbnail?: string;
  description?: string;
  featured?: boolean;
  images?: string[];
  sound?: VideoSound;
  imageDuration?: number;
};
