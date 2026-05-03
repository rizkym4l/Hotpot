"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLocale } from "next-intl";

export function LangToggle() {
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();

  const switchTo = locale === "en" ? "zh" : "en";
  const stripped = pathname.replace(/^\/(en|zh)(?=\/|$)/, "") || "/";
  const target = switchTo === "en" ? stripped : `/zh${stripped === "/" ? "" : stripped}`;

  return (
    <button
      type="button"
      onClick={() => router.push(target)}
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
