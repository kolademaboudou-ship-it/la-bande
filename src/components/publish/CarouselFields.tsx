"use client";

import { useRef, useState } from "react";
import { requestImageUploadUrl } from "@/app/publier/actions";
import { site } from "@/data/site";
import { formatSize } from "@/lib/format-size";
import FormField from "./FormField";
import SoundPicker from "./SoundPicker";

type PickedSound = { id: string; path: string; start: number; end: number };

export default function CarouselFields({
  code,
  images,
  onImagesChange,
  sound,
  onSoundChange,
  imageDuration,
  onImageDurationChange,
  disabled,
}: {
  code: string;
  images: string[];
  onImagesChange: (imgs: string[]) => void;
  sound: PickedSound | null;
  onSoundChange: (s: PickedSound | null) => void;
  imageDuration: number;
  onImageDurationChange: (d: number) => void;
  disabled: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState("");
  const [error, setError] = useState("");

  async function handleFiles(files: FileList) {
    if (files.length === 0) return;
    setUploading(true);
    setError("");
    const added: string[] = [];
    const errors: string[] = [];

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      setUploadProgress(`${i + 1}/${files.length}`);
      try {
        const urlRes = await requestImageUploadUrl(code, { type: file.type, size: file.size });
        if (!urlRes.ok) throw new Error(urlRes.error);
        const upload = await fetch(urlRes.value.uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });
        if (!upload.ok) throw new Error("Upload échoué");
        added.push(urlRes.value.path);
      } catch (err) {
        errors.push(`${file.name}: ${err instanceof Error ? err.message : "Erreur"}`);
      }
    }

    onImagesChange([...images, ...added]);
    setUploadProgress("");
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
    if (errors.length > 0) setError(errors.join("\n"));
  }

  function removeImage(index: number) {
    onImagesChange(images.filter((_, i) => i !== index));
  }

  function moveImage(from: number, to: number) {
    if (to < 0 || to >= images.length) return;
    const arr = [...images];
    [arr[from], arr[to]] = [arr[to], arr[from]];
    onImagesChange(arr);
  }

  return (
    <div className="flex flex-col gap-5">
      <FormField label="Images du carrousel" hint="JPG, PNG ou WebP — 10 Mo max par image. Minimum 2 images.">
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={disabled || uploading}
          onChange={(e) => e.target.files && handleFiles(e.target.files)}
          className="w-full p-4 rounded-[22px] bg-bg border-2 border-dashed border-line text-text file:mr-4 file:px-4 file:py-2 file:rounded-full file:border-0 file:bg-lime file:text-dark file:font-bold file:cursor-pointer"
        />
      </FormField>

      {uploading && <p className="text-sm text-hl font-semibold m-0">Envoi {uploadProgress}…</p>}
      {error && <p className="text-sm text-pink font-semibold m-0 whitespace-pre-line">{error}</p>}

      {images.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {images.map((img, i) => (
            <div key={img} className="relative group w-20 h-20 rounded-xl overflow-hidden border border-line/50 bg-surface2">
              <img src={`${site.mediaUrl}${img}`} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-bg/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                {i > 0 && (
                  <button type="button" onClick={() => moveImage(i, i - 1)} className="w-6 h-6 rounded-full bg-surface border-0 text-text text-xs cursor-pointer flex items-center justify-center">&larr;</button>
                )}
                <button type="button" onClick={() => removeImage(i)} className="w-6 h-6 rounded-full bg-pink border-0 text-dark text-xs cursor-pointer flex items-center justify-center font-bold">&times;</button>
                {i < images.length - 1 && (
                  <button type="button" onClick={() => moveImage(i, i + 1)} className="w-6 h-6 rounded-full bg-surface border-0 text-text text-xs cursor-pointer flex items-center justify-center">&rarr;</button>
                )}
              </div>
              {i === 0 && <span className="absolute top-1 left-1 text-[9px] font-bold bg-hl text-dark px-1.5 rounded-full">1re</span>}
            </div>
          ))}
        </div>
      )}

      <FormField label="Durée par image (secondes)">
        <input
          type="number"
          min={2}
          max={30}
          value={imageDuration}
          onChange={(e) => onImageDurationChange(Math.max(2, Math.min(30, Number(e.target.value))))}
          className="w-full min-h-14 px-5 py-3 rounded-[22px] bg-bg border-2 border-line text-text font-medium text-base font-body outline-none focus:border-text"
        />
      </FormField>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-bold tracking-[1px] uppercase text-faint">Musique de fond (optionnel)</span>
        <SoundPicker code={code} value={sound} onChange={onSoundChange} />
      </div>
    </div>
  );
}
