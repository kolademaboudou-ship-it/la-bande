import { vodunDays } from "./vodun-days";
import { weloveya } from "./weloveya";
import { chillAndGroove } from "./chill-and-groove";
import { eatAndDrink } from "./eat-and-drink";
import { cotonouBarbecue } from "./cotonou-barbecue";
import { chillDuWeekEnd } from "./chill-du-week-end";
import { momentsDetente } from "./moments-detente";

export const videos = [
  ...vodunDays,
  ...weloveya,
  ...chillAndGroove,
  ...eatAndDrink,
  ...cotonouBarbecue,
  ...chillDuWeekEnd,
  ...momentsDetente,
].sort((a, b) => b.date.localeCompare(a.date));
