"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { LoaderCircle, Upload, X } from "lucide-react";
import { uploadImageFile } from "@/lib/upload";
import { toast } from "@/lib/toast";

export function ImageUploader({
  value,
  onChange,
  label = "Upload image",
  compact = false,
}: {
  value: string;
  onChange: (url: string) => void;
  label?: string;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageFile(file, file.name);
      onChange(url);
      toast.success("Image uploaded to ImgBB.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="flex flex-wrap items-center gap-3">
        {value && (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-xl border border-ink/10 bg-sand">
            <Image
              src={value}
              alt="Preview"
              fill
              unoptimized
              sizes="56px"
              className="object-cover"
            />
            <button
              type="button"
              onClick={() => onChange("")}
              aria-label="Remove image"
              className="absolute right-0.5 top-0.5 grid size-5 place-items-center rounded-full bg-forest/80 text-white hover:bg-forest"
            >
              <X size={11} />
            </button>
          </div>
        )}
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className={`inline-flex items-center gap-2 rounded-xl border border-dashed border-ink/25 bg-sand/60 font-bold text-forest transition-colors hover:border-olive hover:bg-lime/25 disabled:opacity-60 ${
            compact ? "px-3 py-2 text-[11px]" : "px-4 py-3 text-xs"
          }`}
        >
          {uploading ? (
            <>
              <LoaderCircle size={15} className="animate-spin" /> Uploading…
            </>
          ) : (
            <>
              <Upload size={15} /> {value ? "Replace image" : label}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
