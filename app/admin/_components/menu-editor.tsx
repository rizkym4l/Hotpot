// app/admin/_components/menu-editor.tsx
"use client";

import { useState, useTransition, useEffect, useRef } from "react";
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const flash = () => {
    setSaved(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSaved(false), 2000);
  };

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
