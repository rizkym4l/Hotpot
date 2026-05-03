"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useTranslations, useLocale } from "next-intl";
import { LangToggle } from "./lang-toggle";

const linkBase =
  "rounded-full px-[18px] py-[7px] text-[12px] font-medium uppercase tracking-[.1em] no-underline whitespace-nowrap transition-[background,transform,opacity] duration-200";

export function Navbar() {
  const t = useTranslations();
  const locale = useLocale();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const prefix = locale === "en" ? "" : `/${locale}`;

  const Outline = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link
      href={`${prefix}${href}`}
      className={`${linkBase} text-[var(--color-off-white)] hover:text-white`}
      style={{ background: "transparent", border: "1.5px solid rgba(228,30,43,0.55)" }}
    >
      {children}
    </Link>
  );

  const Solid = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link
      href={`${prefix}${href}`}
      className={`${linkBase} text-white`}
      style={{ background: "var(--color-red)", border: "none" }}
    >
      {children}
    </Link>
  );

  return (
    <nav
      className="fixed top-0 right-0 left-0 z-[1000] flex items-center justify-between transition-[background,padding] duration-300"
      style={{
        padding: scrolled ? "14px 48px" : "22px 48px",
        background: scrolled ? "rgba(12,6,4,0.95)" : "transparent",
        backdropFilter: scrolled ? "blur(16px)" : "none",
        borderBottom: scrolled ? "1px solid var(--color-border-red)" : "none",
      }}
    >
      <div className="flex items-center gap-[10px]">
        <Outline href="/about">{t("nav-story")}</Outline>
        <Outline href="/menu">{t("nav-menu")}</Outline>
      </div>
      <Link href={`${prefix}/`} className="flex flex-shrink-0 items-center gap-3 no-underline">
        <Image
          src="/logo/dian-huo-logo.jpg"
          alt="Dian Huo Hotpot"
          width={38}
          height={38}
          className="object-contain"
          style={{ filter: "drop-shadow(0 0 8px rgba(228,30,43,0.5))" }}
        />
        <div
          className="text-[13px] leading-[1.25] text-[var(--color-off-white)]"
          style={{ fontFamily: "var(--font-serif-zh)" }}
        >
          點火心窩
          <span
            className="mt-[1px] block text-[9px] tracking-[.22em] text-[var(--color-red)] uppercase"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            Dian Huo Hotpot
          </span>
        </div>
      </Link>
      <div className="flex items-center gap-[10px]">
        <Outline href="/gallery">{t("nav-gallery")}</Outline>
        <Outline href="/experience">{t("nav-experience")}</Outline>
        <Solid href="/reserve">{t("nav-reserve")}</Solid>
        <LangToggle />
      </div>
    </nav>
  );
}
