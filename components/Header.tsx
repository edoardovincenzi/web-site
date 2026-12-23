import { useTranslations } from "next-intl";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import DockingName from "@/components/DockingName";
import MobileMenu from "@/components/MobileMenu";
import SectionLinks from "@/components/SectionLinks";

const LINKS = ["experience", "about", "skills", "education", "contact"] as const;

export default function Header() {
  const t = useTranslations("header");
  const links = LINKS.map((id) => ({ id, label: t(id) }));

  return (
    <>
      <header className="sticky top-0 z-30 bg-background">
        <a
          href="#main-content"
          className="absolute -top-full left-4 bg-foreground px-4 py-2 font-medium text-background focus:top-3"
        >
          {t("skip")}
        </a>
        <div className="page-grid items-center py-3">
          <div className="col-span-4 md:col-span-2 lg:col-span-3">
            <a href="#" aria-label="Edoardo Vincenzi" className="block h-10 w-21" />
          </div>
          <nav aria-label={t("nav")} className="col-span-8 hidden gap-1 md:-ml-2 md:flex lg:col-span-7 lg:-ml-3">
            <SectionLinks links={links} />
          </nav>
          <div className="col-span-8 flex items-center gap-7 justify-self-end md:col-span-2">
            <LanguageSwitcher />
            <MobileMenu label={t("menu")} closeLabel={t("close")} links={links} />
          </div>
        </div>
      </header>
      <DockingName />
    </>
  );
}
