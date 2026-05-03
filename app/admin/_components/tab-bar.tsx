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
