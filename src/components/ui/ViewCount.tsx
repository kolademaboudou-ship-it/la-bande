import { EyeIcon } from "./Icons";

export default function ViewCount({ views }: { views: number }) {
  return (
    <span className="inline-flex items-center gap-[6px] whitespace-nowrap">
      <EyeIcon />
      {views.toLocaleString("fr-FR")} {views > 1 ? "vues" : "vue"}
    </span>
  );
}
