// app/admin/page.tsx
import { readFile } from "fs/promises";
import { join } from "path";
import { Suspense } from "react";
import { TabBar } from "./_components/tab-bar";
import { ContactEditor } from "./_components/contact-editor";
import { MenuEditor } from "./_components/menu-editor";
import { GalleryEditor } from "./_components/gallery-editor";
import type { ContactData, BrothItem, ProteinItem, SpecialItem, GalleryImage } from "./actions";

async function readJSON<T>(filename: string): Promise<T> {
  const raw = await readFile(join(process.cwd(), "content", filename), "utf8");
  return JSON.parse(raw) as T;
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab = "gallery" } = await searchParams;

  const [contact, broths, proteins, specials, gallery] = await Promise.all([
    readJSON<ContactData>("contact.json"),
    readJSON<{ items: BrothItem[] }>("broths.json"),
    readJSON<{ items: ProteinItem[] }>("proteins.json"),
    readJSON<{ items: SpecialItem[] }>("specials.json"),
    readJSON<{ images: GalleryImage[] }>("gallery.json"),
  ]);

  return (
    <div>
      <Suspense fallback={null}>
        <TabBar />
      </Suspense>

      {tab === "gallery" && <GalleryEditor initial={gallery.images} />}
      {tab === "menu" && (
        <MenuEditor
          broths={broths.items}
          proteins={proteins.items}
          specials={specials.items}
        />
      )}
      {tab === "contact" && <ContactEditor initial={contact} />}
    </div>
  );
}
