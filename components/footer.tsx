import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { getContact } from "@/lib/content";
import type { Locale } from "@/lib/types";

export async function Footer({ locale }: { locale: Locale }) {
  const [contact, t] = await Promise.all([getContact(), getTranslations({ locale })]);

  return (
    <footer
      className="py-14"
      style={{
        background: "var(--color-dark)",
        borderTop: "1px solid rgba(228,30,43,0.12)",
      }}
    >
      <div className="mx-auto max-w-[1200px] px-[60px]">
        <div className="flex flex-col items-center justify-between gap-7 md:flex-row md:gap-0">
          <div className="flex items-center gap-[14px]">
            <Image
              src="/logo/dian-huo-logo.jpg"
              alt="Dian Huo Hotpot"
              width={46}
              height={46}
              className="object-contain"
              style={{ filter: "drop-shadow(0 0 10px rgba(228,30,43,0.3))" }}
            />
            <div
              className="text-[16px] text-[var(--color-off-white)]"
              style={{ fontFamily: "var(--font-serif-zh)" }}
            >
              點火心窩
              <span
                className="mt-[2px] block text-[9px] tracking-[.24em] text-[var(--color-red)] uppercase"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                Dian Huo Hotpot
              </span>
            </div>
          </div>
          <div
            className="text-center text-[13px] leading-[1.9] md:text-right"
            style={{ fontFamily: "var(--font-sans)", color: "rgba(247,238,233,.3)" }}
          >
            <div>{locale === "zh" ? contact.address_zh : contact.address_en}</div>
            <div>
              <a
                href={contact.whatsapp}
                className="no-underline transition-colors duration-200"
                style={{ color: "rgba(228,30,43,.6)" }}
              >
                {contact.phone}
              </a>
            </div>
            <div>
              <a
                href={`mailto:${contact.email}`}
                className="no-underline transition-colors duration-200"
                style={{ color: "rgba(228,30,43,.6)" }}
              >
                {contact.email}
              </a>
            </div>
          </div>
        </div>
        <div
          className="mt-8 pt-[26px] text-center text-[11px] tracking-[.12em]"
          style={{
            fontFamily: "var(--font-sans)",
            borderTop: "1px solid rgba(247,238,233,.04)",
            color: "rgba(247,238,233,.16)",
          }}
        >
          {t("footer-copy")}
        </div>
      </div>
    </footer>
  );
}
