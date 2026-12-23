import { cookies, headers } from "next/headers";
import { getRequestConfig } from "next-intl/server";

/** The visitor's saved choice wins, then the browser's languages, in order. */
function resolveLocale(cookie: string | undefined, acceptLanguage: string | null) {
  if (cookie === "it" || cookie === "en") return cookie;
  // Crawlers usually send no header: they get the default, Italian.
  if (!acceptLanguage) return "it";
  // ponytail: trusts header order and ignores q-values, browsers send it sorted.
  const languages = acceptLanguage.split(",").map((tag) => tag.trim().slice(0, 2).toLowerCase());
  return languages.find((language) => language === "it" || language === "en") ?? "en";
}

export default getRequestConfig(async () => {
  const locale = resolveLocale(
    (await cookies()).get("locale")?.value,
    (await headers()).get("accept-language"),
  );

  return {
    locale,
    messages: (await import(`../locales/${locale}.json`)).default,
  };
});
