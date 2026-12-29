"use client";

import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";

const LANGUAGES = [
  { code: "it", label: "IT", name: "Italiano" },
  { code: "en", label: "EN", name: "English" },
] as const;

type Language = (typeof LANGUAGES)[number]["code"];

function setLocaleCookie(code: Language) {
  const secure = window.location.protocol === "https:" ? ";secure" : "";
  document.cookie = `locale=${code};path=/;max-age=31536000;samesite=lax${secure}`;
}

export default function LanguageSwitcher() {
  const t = useTranslations("ui");
  const locale = useLocale();
  const router = useRouter();

  function switchTo(code: Language) {
    if (code === locale) return;
    setLocaleCookie(code);
    router.refresh();
  }

  return (
    <div role="group" aria-label={t("language")} className="-mr-3 flex">
      {LANGUAGES.map(({ code, label, name }) => (
        <button
          type="button"
          key={code}
          lang={code}
          onClick={() => switchTo(code)}
          aria-pressed={locale === code}
          aria-label={`${label}, ${name}`}
          className={`cursor-pointer px-3 py-2 ${
            locale === code
              ? "font-semibold underline decoration-2 underline-offset-8"
              : "text-muted hover:text-foreground"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
