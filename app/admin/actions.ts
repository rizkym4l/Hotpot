// app/admin/actions.ts
"use server";

import { writeFile, readFile, unlink, access } from "fs/promises";
import path, { join } from "path";
import { revalidatePath } from "next/cache";

const CONTENT = join(process.cwd(), "content");
const GALLERY_DIR = join(process.cwd(), "public", "gallery");

// ── Types ────────────────────────────────────────────────────────────────────

export type ContactData = {
  address_en: string; address_zh: string;
  phone: string; whatsapp: string; email: string;
  hours_en: string; hours_zh: string;
  location_en: string; location_zh: string;
  private_en: string; private_zh: string;
  walkin_en: string; walkin_zh: string;
};

export type BrothItem = {
  tag_en: string; tag_zh: string;
  name_en: string; name_zh: string;
  desc_en: string; desc_zh: string;
  price: string; spice: number;
};

export type ProteinItem = {
  tag_en: string; tag_zh: string;
  name_en: string; name_zh: string;
  desc_en: string; desc_zh: string;
  price: string; wide: boolean;
  quote_en?: string; quote_zh?: string;
};

export type SpecialItem = {
  tag_en: string; tag_zh: string;
  name_en: string; name_zh: string;
  desc_en: string; desc_zh: string;
  price: string;
};

export type GalleryImage = { src: string; alt: string };

// ── Actions ──────────────────────────────────────────────────────────────────

export async function saveContact(data: ContactData) {
  await writeFile(join(CONTENT, "contact.json"), JSON.stringify(data, null, 2));
  revalidatePath("/");
  revalidatePath("/reserve");
  revalidatePath("/zh");
  revalidatePath("/zh/reserve");
}

export async function saveBroths(items: BrothItem[]) {
  await writeFile(join(CONTENT, "broths.json"), JSON.stringify({ items }, null, 2));
  revalidatePath("/menu");
  revalidatePath("/zh/menu");
}

export async function saveProteins(items: ProteinItem[]) {
  await writeFile(join(CONTENT, "proteins.json"), JSON.stringify({ items }, null, 2));
  revalidatePath("/menu");
  revalidatePath("/zh/menu");
}

export async function saveSpecials(items: SpecialItem[]) {
  await writeFile(join(CONTENT, "specials.json"), JSON.stringify({ items }, null, 2));
  revalidatePath("/menu");
  revalidatePath("/zh/menu");
}

export async function saveGalleryList(images: GalleryImage[]) {
  await writeFile(join(CONTENT, "gallery.json"), JSON.stringify({ images }, null, 2));
  revalidatePath("/gallery");
  revalidatePath("/zh/gallery");
}

export async function uploadGalleryImage(formData: FormData) {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) throw new Error("No file provided");

  const rawExt = path.extname(file.name).toLowerCase();
  const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".gif"]);
  if (!ALLOWED_EXT.has(rawExt)) throw new Error("Unsupported file type");

  const base = (path.basename(file.name, rawExt).replace(/[^a-zA-Z0-9_-]/g, "_").replace(/^_+/, "") || "image").slice(0, 80);
  let filename = `${base}${rawExt}`;
  let n = 1;
  while (true) {
    try {
      await access(join(GALLERY_DIR, filename));
      filename = `${base}-${n++}${rawExt}`;
    } catch {
      break;
    }
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  await writeFile(join(GALLERY_DIR, filename), buffer);

  const raw = await readFile(join(CONTENT, "gallery.json"), "utf8");
  const data = JSON.parse(raw) as { images: GalleryImage[] };
  data.images.unshift({ src: `/gallery/${filename}`, alt: "Dian Huo Hotpot" });
  await writeFile(join(CONTENT, "gallery.json"), JSON.stringify(data, null, 2));

  revalidatePath("/gallery");
  revalidatePath("/zh/gallery");
}

export async function deleteGalleryImage(src: string) {
  const raw = await readFile(join(CONTENT, "gallery.json"), "utf8");
  const data = JSON.parse(raw) as { images: GalleryImage[] };
  data.images = data.images.filter((img) => img.src !== src);
  await writeFile(join(CONTENT, "gallery.json"), JSON.stringify(data, null, 2));

  const filename = src.replace(/^\/gallery\//, "");
  const target = join(GALLERY_DIR, filename);
  if (!target.startsWith(GALLERY_DIR + path.sep) && target !== GALLERY_DIR) {
    throw new Error("Invalid path");
  }
  try {
    await unlink(target);
  } catch {
    // file may already be gone
  }

  revalidatePath("/gallery");
  revalidatePath("/zh/gallery");
}
