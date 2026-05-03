# Admin CMS + Lang Toggle Fix — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a monolithic in-app content editor at `/admin` covering gallery, menu, and contact; and fix the zh→en language switch bug.

**Architecture:** Server Actions write directly to `content/*.json` and `public/gallery/` on disk. Client Components manage form state and call server actions via `useTransition`. The admin route sits outside the locale layout so it has no Navbar/Footer. Lang toggle is fixed by creating `i18n/navigation.ts` with `createNavigation` so the locale cookie is properly set on switch.

**Tech Stack:** Next.js 16 App Router, Server Actions (`"use server"`), `fs/promises`, `useTransition`, Tailwind CSS (site tokens), next-intl `createNavigation`

---

## File Map

| File | Create/Modify | Purpose |
|---|---|---|
| `i18n/navigation.ts` | Create | next-intl `createNavigation` exports |
| `components/lang-toggle.tsx` | Modify | Use next-intl router for locale switch |
| `app/admin/layout.tsx` | Create | Standalone admin wrapper (no site nav) |
| `app/admin/page.tsx` | Create | Tab switcher, reads all JSON, mounts editors |
| `app/admin/actions.ts` | Create | All server actions — write JSON + handle uploads |
| `app/admin/_components/tab-bar.tsx` | Create | Client tab navigation via `?tab=` search param |
| `app/admin/_components/contact-editor.tsx` | Create | Edit all contact.json fields |
| `app/admin/_components/menu-editor.tsx` | Create | Edit broths / proteins / specials in sub-tabs |
| `app/admin/_components/gallery-editor.tsx` | Create | Image grid, upload, delete, edit alt text |

---

## Task 1: Fix lang toggle — create `i18n/navigation.ts`

**Files:**
- Create: `i18n/navigation.ts`

- [ ] **Step 1: Create the navigation module**

```ts
// i18n/navigation.ts
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter } =
  createNavigation(routing);
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors related to `i18n/navigation.ts`.

- [ ] **Step 3: Commit**

```bash
git add i18n/navigation.ts
git commit -m "feat: add next-intl createNavigation module"
```

---

## Task 2: Fix lang toggle — update `LangToggle` component

**Files:**
- Modify: `components/lang-toggle.tsx`

**Root cause:** Component imports `useRouter`/`usePathname` from `next/navigation`, which doesn't update next-intl's locale cookie. Switching zh→en pushes `/` but the proxy reads the stale "zh" cookie and redirects back.

**Fix:** Use next-intl's `useRouter` + `usePathname` and call `router.replace(pathname, { locale })`. `usePathname` from next-intl returns the path *without* the locale prefix. `router.replace` handles cookie update and rewrite.

- [ ] **Step 1: Replace the component**

```tsx
// components/lang-toggle.tsx
"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";

export function LangToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchTo = locale === "en" ? "zh" : "en";

  return (
    <button
      type="button"
      onClick={() => router.replace(pathname, { locale: switchTo })}
      className="cursor-pointer rounded-full border-[1.5px] bg-transparent px-[14px] py-[6px] text-[11px] tracking-[.1em] whitespace-nowrap transition-[background,color,border-color] duration-200"
      style={{
        fontFamily: "var(--font-serif-zh)",
        borderColor: "rgba(228,30,43,0.45)",
        color: "rgba(228,30,43,0.9)",
      }}
    >
      {switchTo === "zh" ? "中文" : "EN"}
    </button>
  );
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Manual test**
  - Start dev server: `npm run dev`
  - Navigate to `/zh` — page should show in Chinese
  - Click "EN" button — should navigate to `/` and show English content
  - Navigate to `/zh/menu` — click "EN" — should land on `/menu`
  - Navigate to `/menu` — click "中文" — should land on `/zh/menu`

- [ ] **Step 4: Commit**

```bash
git add components/lang-toggle.tsx
git commit -m "fix: lang toggle zh→en by using next-intl router.replace with locale"
```

---

## Task 3: Server actions

**Files:**
- Create: `app/admin/actions.ts`

- [ ] **Step 1: Create actions file**

```ts
// app/admin/actions.ts
"use server";

import { writeFile, readFile, unlink } from "fs/promises";
import { join } from "path";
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
  const file = formData.get("file") as File;
  if (!file || file.size === 0) throw new Error("No file provided");

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filename = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");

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
  try {
    await unlink(join(GALLERY_DIR, filename));
  } catch {
    // file may already be gone
  }

  revalidatePath("/gallery");
  revalidatePath("/zh/gallery");
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Commit**

```bash
git add app/admin/actions.ts
git commit -m "feat: admin server actions for content and gallery"
```

---

## Task 4: Admin layout

**Files:**
- Create: `app/admin/layout.tsx`

- [ ] **Step 1: Create layout**

```tsx
// app/admin/layout.tsx
export const metadata = { title: "Content Manager · Dian Huo" };

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen px-6 py-8" style={{ background: "var(--color-bg)" }}>
      <div className="mx-auto max-w-4xl">
        <div className="mb-8 flex items-center gap-3">
          <span
            className="text-xl font-semibold"
            style={{ color: "var(--color-red)", fontFamily: "var(--font-serif-zh)" }}
          >
            點火心窩
          </span>
          <span className="text-sm tracking-widest uppercase" style={{ color: "rgba(247,238,233,0.4)" }}>
            Content Manager
          </span>
        </div>
        {children}
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/layout.tsx
git commit -m "feat: admin layout"
```

---

## Task 5: Tab bar component

**Files:**
- Create: `app/admin/_components/tab-bar.tsx`

- [ ] **Step 1: Create tab bar**

```tsx
// app/admin/_components/tab-bar.tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

const TABS = ["gallery", "menu", "contact"] as const;

export function TabBar() {
  const params = useSearchParams();
  const active = params.get("tab") ?? "gallery";

  return (
    <div
      className="mb-8 flex gap-2 border-b pb-4"
      style={{ borderColor: "rgba(228,30,43,0.2)" }}
    >
      {TABS.map((tab) => (
        <Link
          key={tab}
          href={`/admin?tab=${tab}`}
          className="rounded-md px-5 py-2 text-sm capitalize transition-colors"
          style={{
            background: active === tab ? "var(--color-red)" : "var(--color-surface)",
            color: active === tab ? "#fff" : "rgba(247,238,233,0.7)",
            textDecoration: "none",
          }}
        >
          {tab}
        </Link>
      ))}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/_components/tab-bar.tsx
git commit -m "feat: admin tab bar"
```

---

## Task 6: Contact editor

**Files:**
- Create: `app/admin/_components/contact-editor.tsx`

- [ ] **Step 1: Create component**

```tsx
// app/admin/_components/contact-editor.tsx
"use client";

import { useState, useTransition } from "react";
import { saveContact, type ContactData } from "../actions";

const FIELDS: { key: keyof ContactData; label: string; multi?: boolean }[] = [
  { key: "address_en", label: "Address (EN)" },
  { key: "address_zh", label: "Address (ZH)" },
  { key: "phone", label: "Phone" },
  { key: "whatsapp", label: "WhatsApp Link" },
  { key: "email", label: "Email" },
  { key: "hours_en", label: "Opening Hours (EN)", multi: true },
  { key: "hours_zh", label: "Opening Hours (ZH)", multi: true },
  { key: "location_en", label: "Location Detail (EN)", multi: true },
  { key: "location_zh", label: "Location Detail (ZH)", multi: true },
  { key: "private_en", label: "Private Events Note (EN)", multi: true },
  { key: "private_zh", label: "Private Events Note (ZH)", multi: true },
  { key: "walkin_en", label: "Walk-in Note (EN)", multi: true },
  { key: "walkin_zh", label: "Walk-in Note (ZH)", multi: true },
];

export function ContactEditor({ initial }: { initial: ContactData }) {
  const [data, setData] = useState(initial);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const set =
    (key: keyof ContactData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSave = () => {
    startTransition(async () => {
      await saveContact(data);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    });
  };

  return (
    <div>
      <div className="grid gap-4">
        {FIELDS.map(({ key, label, multi }) => (
          <label key={key} className="block">
            <span className="mb-1 block text-xs" style={{ color: "rgba(247,238,233,0.5)" }}>
              {label}
            </span>
            {multi ? (
              <textarea
                value={data[key]}
                onChange={set(key)}
                rows={3}
                style={inputStyle}
              />
            ) : (
              <input value={data[key]} onChange={set(key)} style={inputStyle} />
            )}
          </label>
        ))}
      </div>
      <button onClick={handleSave} disabled={isPending} style={btnStyle}>
        {isPending ? "Saving…" : saved ? "Saved ✓" : "Save Contact Info"}
      </button>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  width: "100%",
  background: "#1E0E0A",
  border: "1px solid rgba(228,30,43,0.2)",
  borderRadius: 6,
  color: "#F7EEE9",
  padding: "8px 12px",
  fontSize: 14,
  boxSizing: "border-box",
  resize: "vertical",
};

const btnStyle: React.CSSProperties = {
  marginTop: 24,
  background: "#E41E2B",
  color: "#fff",
  border: "none",
  borderRadius: 6,
  padding: "10px 24px",
  cursor: "pointer",
  fontSize: 14,
  opacity: 1,
};
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/_components/contact-editor.tsx
git commit -m "feat: admin contact editor"
```

---

## Task 7: Menu editor

**Files:**
- Create: `app/admin/_components/menu-editor.tsx`

- [ ] **Step 1: Create component**

```tsx
// app/admin/_components/menu-editor.tsx
"use client";

import { useState, useTransition } from "react";
import {
  saveBroths, saveProteins, saveSpecials,
  type BrothItem, type ProteinItem, type SpecialItem,
} from "../actions";

type Tab = "broths" | "proteins" | "specials";

type Props = {
  broths: BrothItem[];
  proteins: ProteinItem[];
  specials: SpecialItem[];
};

export function MenuEditor({ broths: initBroths, proteins: initProteins, specials: initSpecials }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("broths");
  const [broths, setBroths] = useState(initBroths);
  const [proteins, setProteins] = useState(initProteins);
  const [specials, setSpecials] = useState(initSpecials);
  const [isPending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  const handleSave = () => {
    startTransition(async () => {
      if (activeTab === "broths") await saveBroths(broths);
      if (activeTab === "proteins") await saveProteins(proteins);
      if (activeTab === "specials") await saveSpecials(specials);
      flash();
    });
  };

  return (
    <div>
      {/* Sub-tabs */}
      <div className="mb-6 flex gap-2">
        {(["broths", "proteins", "specials"] as Tab[]).map((t) => (
          <button
            key={t}
            onClick={() => setActiveTab(t)}
            className="rounded px-4 py-1.5 text-sm capitalize"
            style={{
              background: activeTab === t ? "var(--color-card)" : "transparent",
              color: activeTab === t ? "#F7EEE9" : "rgba(247,238,233,0.5)",
              border: "1px solid rgba(228,30,43,0.2)",
              cursor: "pointer",
            }}
          >
            {t}
          </button>
        ))}
      </div>

      {activeTab === "broths" && (
        <ItemList
          items={broths}
          fields={BROTH_FIELDS}
          onChange={(i, key, val) =>
            setBroths((prev) => prev.map((item, idx) => idx === i ? { ...item, [key]: val } : item))
          }
        />
      )}
      {activeTab === "proteins" && (
        <ItemList
          items={proteins}
          fields={PROTEIN_FIELDS}
          onChange={(i, key, val) =>
            setProteins((prev) => prev.map((item, idx) => idx === i ? { ...item, [key]: val } : item))
          }
        />
      )}
      {activeTab === "specials" && (
        <ItemList
          items={specials}
          fields={SPECIAL_FIELDS}
          onChange={(i, key, val) =>
            setSpecials((prev) => prev.map((item, idx) => idx === i ? { ...item, [key]: val } : item))
          }
        />
      )}

      <button onClick={handleSave} disabled={isPending} style={btnStyle}>
        {isPending ? "Saving…" : saved ? "Saved ✓" : `Save ${activeTab}`}
      </button>
    </div>
  );
}

type FieldDef = { key: string; label: string; multi?: boolean; number?: boolean };

function ItemList({
  items,
  fields,
  onChange,
}: {
  items: Record<string, unknown>[];
  fields: FieldDef[];
  onChange: (index: number, key: string, value: unknown) => void;
}) {
  return (
    <div className="flex flex-col gap-6">
      {items.map((item, i) => (
        <div
          key={i}
          className="rounded-lg p-4"
          style={{ background: "var(--color-surface)", border: "1px solid rgba(228,30,43,0.1)" }}
        >
          <p className="mb-3 text-xs font-medium uppercase tracking-widest" style={{ color: "var(--color-red)" }}>
            {String(item.name_en ?? `Item ${i + 1}`)}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {fields.map(({ key, label, multi, number }) => (
              <label key={key} className={multi ? "sm:col-span-2" : ""}>
                <span className="mb-1 block text-xs" style={{ color: "rgba(247,238,233,0.5)" }}>{label}</span>
                {multi ? (
                  <textarea
                    value={String(item[key] ?? "")}
                    rows={2}
                    onChange={(e) => onChange(i, key, e.target.value)}
                    style={inputStyle}
                  />
                ) : (
                  <input
                    type={number ? "number" : "text"}
                    value={String(item[key] ?? "")}
                    onChange={(e) => onChange(i, key, number ? Number(e.target.value) : e.target.value)}
                    style={inputStyle}
                  />
                )}
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

const BROTH_FIELDS: FieldDef[] = [
  { key: "tag_en", label: "Tag (EN)" }, { key: "tag_zh", label: "Tag (ZH)" },
  { key: "name_en", label: "Name (EN)" }, { key: "name_zh", label: "Name (ZH)" },
  { key: "desc_en", label: "Description (EN)", multi: true },
  { key: "desc_zh", label: "Description (ZH)", multi: true },
  { key: "price", label: "Price" }, { key: "spice", label: "Spice (0–3)", number: true },
];

const PROTEIN_FIELDS: FieldDef[] = [
  { key: "tag_en", label: "Tag (EN)" }, { key: "tag_zh", label: "Tag (ZH)" },
  { key: "name_en", label: "Name (EN)" }, { key: "name_zh", label: "Name (ZH)" },
  { key: "desc_en", label: "Description (EN)", multi: true },
  { key: "desc_zh", label: "Description (ZH)", multi: true },
  { key: "price", label: "Price" },
  { key: "quote_en", label: "Quote (EN)" }, { key: "quote_zh", label: "Quote (ZH)" },
];

const SPECIAL_FIELDS: FieldDef[] = [
  { key: "tag_en", label: "Tag (EN)" }, { key: "tag_zh", label: "Tag (ZH)" },
  { key: "name_en", label: "Name (EN)" }, { key: "name_zh", label: "Name (ZH)" },
  { key: "desc_en", label: "Description (EN)", multi: true },
  { key: "desc_zh", label: "Description (ZH)", multi: true },
  { key: "price", label: "Price" },
];

const inputStyle: React.CSSProperties = {
  width: "100%", background: "#0C0604",
  border: "1px solid rgba(228,30,43,0.15)", borderRadius: 4,
  color: "#F7EEE9", padding: "6px 10px", fontSize: 13, boxSizing: "border-box", resize: "vertical",
};

const btnStyle: React.CSSProperties = {
  marginTop: 24, background: "#E41E2B", color: "#fff",
  border: "none", borderRadius: 6, padding: "10px 24px", cursor: "pointer", fontSize: 14,
};
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/_components/menu-editor.tsx
git commit -m "feat: admin menu editor (edit-only)"
```

---

## Task 8: Gallery editor

**Files:**
- Create: `app/admin/_components/gallery-editor.tsx`

- [ ] **Step 1: Create component**

```tsx
// app/admin/_components/gallery-editor.tsx
"use client";

import { useState, useTransition, useRef } from "react";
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

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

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
    for (const file of files) {
      const fd = new FormData();
      fd.append("file", file);
      await uploadGalleryImage(fd);
    }
    // Refresh image list from server by reloading the page
    window.location.reload();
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
      {/* Upload */}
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

      {/* Grid */}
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

      {/* Save alt texts */}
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
```

- [ ] **Step 2: Commit**

```bash
git add app/admin/_components/gallery-editor.tsx
git commit -m "feat: admin gallery editor with upload and delete"
```

---

## Task 9: Admin page — wire everything together

**Files:**
- Create: `app/admin/page.tsx`

- [ ] **Step 1: Create the page**

```tsx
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
      <Suspense>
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
```

- [ ] **Step 2: Verify TypeScript**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 3: Smoke test**

Start dev: `npm run dev`

- Open `http://localhost:3000/admin` — should show the admin panel with Gallery tab active
- Click Menu tab — should show broths/proteins/specials sub-tabs with all items editable
- Click Contact tab — should show all contact fields
- Edit a contact field → Save — `content/contact.json` should update on disk
- Edit a menu field → Save — corresponding `content/*.json` should update
- Upload a photo via Gallery — file should appear in `public/gallery/`, entry added to `content/gallery.json`

- [ ] **Step 4: Final commit**

```bash
git add app/admin/page.tsx
git commit -m "feat: admin page — gallery, menu, contact editors"
```

---

## Task 10: Remove stale Decap CMS files

The Decap CMS `public/admin/` is now replaced by the in-app CMS at `/admin`.

- [ ] **Step 1: Remove Decap files**

```bash
git rm public/admin/index.html public/admin/config.yml
git rm -r public/admin
```

- [ ] **Step 2: Remove Netlify Identity script from root layout**

In `app/layout.tsx`, remove the `<Script src="https://identity.netlify.com/...">` tag and the `identityRedirect` inline script block. The layout becomes:

```tsx
// app/layout.tsx
import type { Metadata } from "next";
import { Outfit, Big_Shoulders, Noto_Serif_SC } from "next/font/google";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sans-loaded",
  display: "swap",
});

const display = Big_Shoulders({
  subsets: ["latin"],
  weight: ["700", "800", "900"],
  variable: "--font-display-loaded",
  display: "swap",
});

const notoSerifSc = Noto_Serif_SC({
  subsets: ["latin"],
  weight: ["300", "400", "600"],
  variable: "--font-serif-zh-loaded",
  display: "swap",
});

export const metadata: Metadata = {
  title: "點火心窩 · Dian Huo Hotpot",
  description: "Rooftop hotpot above the city skyline. Fire, flavour, and the open night sky.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${outfit.variable} ${display.variable} ${notoSerifSc.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add app/layout.tsx
git commit -m "chore: remove Decap CMS, clean up Netlify Identity scripts"
```
