// app/admin/_components/gallery-editor.tsx
"use client";

import { useState, useTransition, useRef, useEffect } from "react";
import Image from "next/image";
import {
  saveGalleryList, uploadGalleryImage, deleteGalleryImage,
  type GalleryImage,
} from "../actions";

export function GalleryEditor({ initial }: { initial: GalleryImage[] }) {
  const [images, setImages] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const flash = () => {
    setSaved(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSaved(false), 2000);
  };

  const handleAltChange = (index: number, alt: string) => {
    setImages((prev) => prev.map((img, i) => (i === index ? { ...img, alt } : img)));
  };

  const handleSaveList = () => {
    startTransition(async () => {
      await saveGalleryList(images);
      flash();
    });
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const fd = new FormData();
        fd.append("file", file);
        await uploadGalleryImage(fd);
      }
      window.location.reload();
    } catch (err) {
      console.error(err);
      alert(`Upload failed: ${err instanceof Error ? err.message : "unknown error"}`);
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const handleDelete = (src: string) => {
    if (!confirm(`Delete ${src}?`)) return;
    startTransition(async () => {
      await deleteGalleryImage(src);
      setImages((prev) => prev.filter((img) => img.src !== src));
    });
  };

  return (
    <div>
      <div className="mb-6 flex items-center gap-4">
        <button
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          style={{ ...btnStyle, background: "var(--color-surface)" }}
        >
          {uploading ? "Uploading…" : "+ Upload Photos"}
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple
          className="hidden"
          onChange={handleUpload}
        />
        <span className="text-xs" style={{ color: "rgba(247,238,233,0.4)" }}>
          Saved to <code>public/gallery/</code>
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((img, i) => (
          <div
            key={img.src}
            className="overflow-hidden rounded-lg"
            style={{ background: "var(--color-surface)", border: "1px solid rgba(228,30,43,0.1)" }}
          >
            <div className="relative aspect-video w-full bg-black">
              <Image
                src={img.src}
                alt={img.alt}
                fill
                className="object-cover"
                sizes="(max-width: 640px) 100vw, 33vw"
              />
            </div>
            <div className="p-3">
              <input
                value={img.alt}
                onChange={(e) => handleAltChange(i, e.target.value)}
                placeholder="Alt text"
                style={{ ...inputStyle, marginBottom: 8 }}
              />
              <button
                onClick={() => handleDelete(img.src)}
                disabled={isPending}
                style={{ fontSize: 12, color: "rgba(228,30,43,0.7)", background: "none", border: "none", cursor: "pointer", padding: 0 }}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {images.length > 0 && (
        <button onClick={handleSaveList} disabled={isPending} style={{ ...btnStyle, marginTop: 24 }}>
          {isPending ? "Saving…" : saved ? "Saved ✓" : "Save Alt Texts"}
        </button>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%", background: "#0C0604",
  border: "1px solid rgba(228,30,43,0.15)", borderRadius: 4,
  color: "#F7EEE9", padding: "6px 10px", fontSize: 12, boxSizing: "border-box",
};

const btnStyle: React.CSSProperties = {
  background: "#E41E2B", color: "#fff", border: "none",
  borderRadius: 6, padding: "10px 20px", cursor: "pointer", fontSize: 14,
};
