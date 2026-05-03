import Link from "next/link";
import type { ReactNode } from "react";

const baseLink =
  "inline-block rounded-full text-[13px] font-semibold tracking-[.14em] uppercase no-underline transition-all duration-200";

export function PrimaryLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`${baseLink} text-white`}
      style={{
        fontFamily: "var(--font-sans)",
        background: "var(--color-red)",
        padding: "14px 38px",
        boxShadow: "0 4px 24px rgba(228,30,43,0.35)",
      }}
    >
      <span className="relative z-10">{children}</span>
    </Link>
  );
}

export function OutlineLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className={`${baseLink} text-[var(--color-off-white)]`}
      style={{
        fontFamily: "var(--font-sans)",
        background: "transparent",
        border: "1.5px solid rgba(247,238,233,0.28)",
        padding: "13px 38px",
      }}
    >
      {children}
    </Link>
  );
}
