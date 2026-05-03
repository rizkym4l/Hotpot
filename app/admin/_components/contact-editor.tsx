// app/admin/_components/contact-editor.tsx
"use client";

import { useState, useTransition, useEffect, useRef } from "react";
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const set =
    (key: keyof ContactData) =>
    (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setData((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSave = () => {
    startTransition(async () => {
      await saveContact(data);
      setSaved(true);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setSaved(false), 2000);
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
