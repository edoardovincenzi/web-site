import { useTranslations } from "next-intl";

export default function HeroSection() {
  const t = useTranslations("hero");

  return (
    <section className="page-grid min-h-[calc(100svh-4.5rem)] content-between gap-y-10 pb-10 pt-6 sm:pb-14">
      <h1 className="hero-name col-span-12">
        <span className="block">Edoardo</span> <span className="block">Vincenzi</span>
      </h1>

      <div className="col-span-12 md:col-span-5">
        <p className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{t("title")}</p>
        <p className="mt-3 text-muted">{t("availability")}</p>
        <p className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <a
            href="#contact"
            data-lta-event="hero_contact_click"
            data-lta-event-category="cta"
            className="bg-highlight px-6 py-3 font-semibold text-black hover:bg-foreground"
          >
            {t("cta")}
          </a>
          <a href={t("cvHref")} target="_blank" rel="noopener" className="link py-3">
            {t("cv")}
          </a>
        </p>
      </div>

      <div className="col-span-12 md:col-span-6 md:col-start-7 lg:col-span-5 lg:col-start-8">
        <p className="text-lg leading-relaxed sm:text-xl">{t("tagline")}</p>
      </div>
    </section>
  );
}
