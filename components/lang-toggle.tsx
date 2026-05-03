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
