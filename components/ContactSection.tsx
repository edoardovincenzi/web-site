import { useTranslations } from "next-intl";
import CopyButton from "@/components/CopyButton";

export const EMAIL = "edoardo.vincenzi95@gmail.com";

export default function ContactSection() {
  const t = useTranslations("contact");

  return (
    <section id="contact" aria-labelledby="contact-heading" className="min-h-[65svh] bg-accent text-white">
      <div className="page-grid gap-y-8 pb-28 pt-24 sm:pt-36">
        <h2 id="contact-heading" className="section-title col-span-12 max-w-[16ch]">
          {t("title")}
        </h2>
        <p className="col-span-12 max-w-[52ch] text-lg leading-relaxed sm:text-xl">{t("description")}</p>
        <p className="col-span-12 mt-8 justify-self-start">
          <a
            href={`mailto:${EMAIL}`}
            data-lta-event="contact_email_click"
            data-lta-event-category="contact"
            className="link text-[clamp(1.2rem,4.4vw,4rem)] font-semibold tracking-tight"
          >
            {EMAIL}
          </a>
        </p>
        <div className="col-span-12 flex flex-wrap items-center gap-x-8 gap-y-3">
          <CopyButton text={EMAIL} />
          <a href="https://www.linkedin.com/in/edoardo-vincenzi" target="_blank" rel="noopener noreferrer" className="link py-3">
            LinkedIn
          </a>
          <a href="https://github.com/edoardovincenzi" target="_blank" rel="noopener noreferrer" className="link py-3">
            GitHub
          </a>
        </div>
        <footer className="col-span-12 mt-16 flex flex-wrap items-center gap-x-8 gap-y-3">
          <span>&copy; {new Date().getFullYear()} Edoardo Vincenzi</span>
          <a href="/llms.txt" hrefLang="en" className="link py-3">
            {t("fullProfile")}
          </a>
        </footer>
      </div>
    </section>
  );
}
