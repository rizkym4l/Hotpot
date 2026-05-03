import type { ReactNode } from "react";
import { formatRich } from "@/lib/format-rich";

type Props = {
  label: ReactNode;
  title: string;
  fontSize?: string;
  marginBottom?: number;
};

export function SectionLabel({ children }: { children: ReactNode }) {
  return (
    <div
      className="mb-4 flex items-center gap-[14px] text-[10px] tracking-[.38em] uppercase"
      style={{ fontFamily: "var(--font-sans)", color: "var(--color-red)" }}
    >
      <span className="block h-px w-8" style={{ background: "var(--color-red)", opacity: 0.7 }} />
      {children}
    </div>
  );
}

export function SectionHeading({ label, title, fontSize = "clamp(40px, 6vw, 74px)", marginBottom = 16 }: Props) {
  return (
    <>
      <SectionLabel>{label}</SectionLabel>
      <h2
        className="font-black text-white uppercase"
        style={{
          fontFamily: "var(--font-display)",
          fontSize,
          lineHeight: 0.9,
          letterSpacing: "-0.01em",
          marginBottom,
        }}
      >
        {formatRich(title)}
      </h2>
    </>
  );
}
