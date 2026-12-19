import { chillDuWeekEnd } from "./chill-du-week-end";
import { momentsDetente } from "./moments-detente";

// Un fichier par événement. Pour un nouvel événement : crée son fichier et ajoute-le ici.
export const videos = [...chillDuWeekEnd, ...momentsDetente].sort((a, b) => b.date.localeCompare(a.date));
