import type { ReactNode } from "react";
import { formatRich } from "@/lib/format-rich";

type Props = {
  label: ReactNode;
  title: string;
  zh: ReactNode;
  watermark: string;
};

export function PageHeader({ label, title, zh, watermark }: Props) {
  return (
    <header
      className="relative flex min-h-[56vh] flex-col items-center justify-center overflow-hidden text-center"
      style={{ background: "var(--color-bg)", padding: "130px 24px 70px" }}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-black whitespace-nowrap"
        style={{
          fontFamily: "var(--font-display)",
          fontSize: "clamp(140px, 24vw, 300px)",
          color: "transparent",
          WebkitTextStroke: "1px rgba(228,30,43,0.07)",
          lineHeight: 1,
          letterSpacing: "-0.02em",
          zIndex: 0,
        }}
      >
        {watermark}
      </div>
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-[60px] left-1/2 h-[280px] w-[600px] -translate-x-1/2"
        style={{
          background: "radial-gradient(ellipse, rgba(228,30,43,0.18) 0%, transparent 70%)",
          animation: "glow-pulse 4s ease-in-out infinite",
        }}
      />
      <div className="relative z-10">
        <div
          className="mb-4 flex items-center gap-[14px] text-[10px] tracking-[.38em] uppercase"
          style={{ fontFamily: "var(--font-sans)", color: "var(--color-red)" }}
        >
          <span className="block h-px w-8" style={{ background: "var(--color-red)", opacity: 0.7 }} />
          {label}
        </div>
        <h1
          className="font-black text-white uppercase"
          style={{
            fontFamily: "var(--font-display)",
            fontSize: "clamp(52px, 9vw, 110px)",
            lineHeight: 0.92,
            letterSpacing: "-0.01em",
            marginBottom: "18px",
          }}
        >
          {formatRich(title)}
        </h1>
        <p
          className="text-[13px] tracking-[.2em]"
          style={{ fontFamily: "var(--font-serif-zh)", color: "rgba(247,238,233,0.38)" }}
        >
          {zh}
        </p>
      </div>
    </header>
  );
}
