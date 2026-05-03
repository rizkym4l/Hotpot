import { readFile } from "node:fs/promises";
import path from "node:path";
import type {
  ContactInfo,
  GalleryCollection,
  MenuCollection,
} from "./types";

const CONTENT_DIR = path.join(process.cwd(), "content");

async function readJson<T>(filename: string): Promise<T> {
  const raw = await readFile(path.join(CONTENT_DIR, filename), "utf-8");
  return JSON.parse(raw) as T;
}

export const getBroths = () => readJson<MenuCollection>("broths.json");
export const getProteins = () => readJson<MenuCollection>("proteins.json");
export const getSpecials = () => readJson<MenuCollection>("specials.json");
export const getGallery = () => readJson<GalleryCollection>("gallery.json");
export const getContact = () => readJson<ContactInfo>("contact.json");
