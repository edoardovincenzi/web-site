import { useTranslations } from "next-intl";

/**
 * Link back to the top, bottom right. No scroll listener: the track starts two screens
 * down, so the link comes in with the page, then `sticky` holds it there.
 */
export default function BackToTop() {
  const t = useTranslations("header");

  return (
    <div className="pointer-events-none absolute bottom-0 right-4 top-[200svh] z-20 flex flex-col justify-end sm:right-6">
      <a
        href="#"
        aria-label={t("top")}
        className="pointer-events-auto sticky bottom-4 mb-4 grid size-12 place-items-center border-2 border-foreground bg-background text-foreground hover:bg-highlight hover:text-black focus-visible:bg-highlight focus-visible:text-black sm:bottom-6 sm:mb-6"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="M12 20V5M5 12l7-7 7 7" />
        </svg>
      </a>
    </div>
  );
}
