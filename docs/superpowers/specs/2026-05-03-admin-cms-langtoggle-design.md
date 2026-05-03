# Design: In-App Admin CMS + Lang Toggle Fix

**Date:** 2026-05-03  
**Status:** Approved

---

## 1. Overview

Two deliverables:
1. **Admin CMS** — a monolithic content editor at `/admin` built inside the Next.js app, replacing Decap CMS. No authentication. Edits `content/*.json` and `public/gallery/` directly via server actions.
2. **Lang toggle bug fix** — switching from Chinese back to English currently fails because `LangToggle` uses `next/navigation` router instead of next-intl's locale-aware router, so the locale cookie is never updated.

---

## 2. Admin CMS

### 2.1 Architecture

**Approach:** Server Actions + Client Components (no API routes).

```
app/admin/
  layout.tsx              ← standalone layout, no site navbar/footer
  page.tsx                ← tab switcher: Gallery | Menu | Contact
  actions.ts              ← all server actions ("use server")
  _components/
    gallery-editor.tsx    ← image list + upload
    menu-editor.tsx       ← tabbed: Broths / Proteins / Specials
    contact-editor.tsx    ← contact info fields
```

### 2.2 Routing & Access

- `/admin` is already excluded from the locale proxy matcher: `/((?!api|_next|admin|.*\\..*).*)`.
- No `app/admin/[locale]/` — admin is locale-agnostic.
- No authentication. Access by URL only.

### 2.3 Server Actions (`actions.ts`)

All actions are `"use server"` functions that:
- Read the relevant `content/*.json`
- Merge/replace the relevant fields
- Write back with `fs.writeFile`
- Call `revalidatePath("/")` (and relevant routes) so the live site reflects changes immediately

Actions:
| Action | File written |
|---|---|
| `saveContact(data)` | `content/contact.json` |
| `saveBroths(items)` | `content/broths.json` |
| `saveProteins(items)` | `content/proteins.json` |
| `saveSpecials(items)` | `content/specials.json` |
| `saveGalleryList(images)` | `content/gallery.json` |
| `uploadGalleryImage(formData)` | `public/gallery/[filename]` + updates `gallery.json` |
| `deleteGalleryImage(src)` | removes from `gallery.json`, deletes file from `public/gallery/` |

### 2.4 Gallery Editor

- Displays current images as a grid with filename + alt text.
- Upload: `<input type="file" multiple accept="image/*">` → FormData → `uploadGalleryImage` server action → `fs.writeFile` to `public/gallery/[originalname]`.
- Delete: button per image → `deleteGalleryImage` → removes entry from `gallery.json` + `fs.unlink` the file.
- Alt text: inline editable field per image, saved via `saveGalleryList`.

### 2.5 Menu Editor

Three sub-tabs: Broths, Proteins, Specials.  
Each renders a list of cards — one card per menu item — with all bilingual fields editable inline.  
"Save" button per section triggers the relevant server action.  
No add/delete/reorder (edit-only as agreed).

### 2.6 Contact Editor

Single form with all fields from `contact.json`.  
Multiline fields (hours, location, etc.) use `<textarea>`.  
One "Save" button → `saveContact`.

### 2.7 UI Style

Clean, functional dark admin theme — consistent with the site's dark palette (`--color-bg`, `--color-surface`, `--color-red`) but no site chrome (no Navbar, no Footer, no CustomCursor). Simple tab navigation at the top.

---

## 3. Lang Toggle Fix

### 3.1 Root Cause

`LangToggle` imports `useRouter` and `usePathname` from `next/navigation`. When switching zh → en, it calls `router.push("/")`. But next-intl's proxy middleware reads the locale cookie (still "zh") and redirects back to `/zh`.

### 3.2 Fix

Create `i18n/navigation.ts` using next-intl's `createNavigation`:

```ts
// i18n/navigation.ts
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

export const { Link, redirect, usePathname, useRouter } = createNavigation(routing);
```

Update `LangToggle` to:
- Import `useRouter` and `usePathname` from `@/i18n/navigation`
- Call `router.replace(pathname, { locale: switchTo })` — this updates the locale cookie and navigates correctly

### 3.3 Affected Files

- `i18n/navigation.ts` — new file
- `components/lang-toggle.tsx` — simplified, use next-intl router

---

## 4. Data Flow

```
User edits field in admin UI (client component)
  → clicks Save
  → server action called with FormData / plain object
  → fs.writeFile updates content/*.json
  → revalidatePath() clears Next.js cache for affected routes
  → live site reflects new content on next request
```

For image upload:
```
User selects file(s)
  → FormData sent to uploadGalleryImage server action
  → fs.writeFile to public/gallery/[filename]
  → gallery.json updated with new entry
  → revalidatePath("/gallery")
```

---

## 5. Out of Scope

- Authentication / login
- Add / delete / reorder menu items
- Cloud image storage
- Rich text / markdown editing
- Preview mode
