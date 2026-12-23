import { useTranslations } from "next-intl";

export default function AboutSection() {
  const t = useTranslations("about");

  return (
    <section id="about" aria-labelledby="about-heading" className="page-grid gap-y-10 py-24 sm:py-36">
      <h2 id="about-heading" className="section-title col-span-12 lg:col-span-6">
        {t("sectionTitle")}
      </h2>
      <div className="col-span-12 max-w-[62ch] space-y-6 text-lg leading-relaxed sm:text-xl lg:col-span-6">
        <p>{t("p1")}</p>
        <p>{t("p2")}</p>
        <p>{t("p3")}</p>
      </div>
    </section>
  );
}
