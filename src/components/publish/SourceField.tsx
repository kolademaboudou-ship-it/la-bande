import { COMPRESS_ABOVE_MB } from "@/lib/publish-types";
import FormField, { inputClass } from "./FormField";

export type SourceMode = "file" | "link" | "carrousel";

const MODES: { value: SourceMode; label: string }[] = [
  { value: "file", label: "Envoyer un fichier" },
  { value: "link", label: "Coller un lien" },
  { value: "carrousel", label: "Carrousel d\u2019images" },
];

export default function SourceField({
  mode,
  onModeChange,
  onFileChange,
}: {
  mode: SourceMode;
  onModeChange: (mode: SourceMode) => void;
  onFileChange?: (file: File | null) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label="Type de vidéo" className="flex flex-wrap gap-[10px]">
        {MODES.map((m) => (
          <button
            key={m.value}
            type="button"
            role="radio"
            aria-checked={mode === m.value}
            onClick={() => onModeChange(m.value)}
            className={`min-h-[44px] px-[18px] rounded-full font-semibold text-[15px] cursor-pointer border-2 ${
              mode === m.value ? "bg-lime text-dark border-lime" : "bg-transparent text-text border-line"
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {mode === "file" && (
        <FormField label="Fichier vidéo" hint={`MP4, MOV ou WebM. Au-delà de ${COMPRESS_ABOVE_MB} Mo, la vidéo est compressée avant l'envoi.`}>
          <input
            type="file"
            name="file"
            accept="video/mp4,video/quicktime,video/webm"
            required
            onChange={(e) => onFileChange?.(e.target.files?.[0] ?? null)}
            className="w-full p-4 rounded-[22px] bg-bg border-2 border-dashed border-line text-text file:mr-4 file:px-4 file:py-2 file:rounded-full file:border-0 file:bg-lime file:text-dark file:font-bold file:cursor-pointer"
          />
        </FormField>
      )}
      {mode === "link" && (
        <FormField label="Lien TikTok ou YouTube" hint="Le lien complet, pas un lien court vm.tiktok.com.">
          <input
            type="url"
            name="link"
            required
            placeholder="https://www.tiktok.com/@compte/video/…"
            className={inputClass}
          />
        </FormField>
      )}
    </div>
  );
}
