import { useTranslations } from "next-intl";
import MeappDemo from "@/components/MeappDemo";
import MomDemo from "@/components/MomDemo";
import ProjectIndex from "@/components/ProjectIndex";
import RedDemo from "@/components/RedDemo";
import TodubaDemo from "@/components/TodubaDemo";
import TradingDemo from "@/components/TradingDemo";

function ProjectText({ id, className = "" }: { id: string; className?: string }) {
  const t = useTranslations(`projects.items.${id}`);
  const kind = t("kind");

  return (
    <div className={`col-span-12 max-w-[60ch] space-y-4 text-lg leading-relaxed ${className}`}>
      {kind && <p className="text-xl font-semibold leading-tight tracking-tight sm:text-2xl">{kind}</p>}
      {(t.raw("points") as string[]).map((point) => (
        <p key={point}>{point}</p>
      ))}
    </div>
  );
}

const PROJECTS = ["toduba", "trading", "red", "meapp", "mom"];

interface Props {
  company: string;
  role: string;
  period: string;
}

/**
 * The freelance job as a chapter: its bar stays under the navbar for as long as
 * its projects scroll by. Each project gets its own sheet: ground colour, width
 * of the typeface and layout.
 */
export default function FreelanceProjects({ company, role, period }: Props) {
  const t = useTranslations("projects");
  const name = (id: string) => t(`items.${id}.name`);

  return (
    <article id="freelance" aria-labelledby="freelance-heading">
      <div className="page-grid items-end gap-y-6 pb-10 sm:pb-14">
        <div className="col-span-12 lg:col-span-7">
          <h3 id="freelance-heading" className="company-name">
            {company}
          </h3>
          <p className="mt-4 text-lg text-accent-light">{role}</p>
          <p className="text-lg text-muted">{period}</p>
        </div>
        <p className="col-span-12 max-w-[40ch] text-lg leading-relaxed sm:text-xl lg:col-span-5">{t("intro")}</p>
      </div>

      <ProjectIndex
        company={company}
        period={period}
        label={t("index")}
        projects={PROJECTS.map((id) => ({ id, label: t(`items.${id}.short`) }))}
      />

      <section id="toduba" className="scroll-mt-12 bg-accent py-16 text-white sm:py-24">
        <div className="page-grid gap-y-10 sm:gap-y-16">
          <h4 className="project-name col-span-12 text-[min(17vw,17rem)] [font-stretch:125%]">
            {name("toduba")}
          </h4>
          <div className="col-span-12 lg:col-span-7">
            <TodubaDemo />
          </div>
          <ProjectText id="toduba" className="lg:col-span-4 lg:col-start-9" />
        </div>
      </section>

      <section id="trading" className="scroll-mt-12 py-16 sm:py-24">
        <div className="page-grid gap-y-10 pb-12">
          <h4 className="project-name col-span-12 text-[clamp(4rem,12.5vw,12.5rem)] [font-stretch:75%] lg:col-span-7">
            {name("trading")}
          </h4>
          <ProjectText id="trading" className="lg:col-span-5 lg:self-end" />
        </div>
        <TradingDemo />
      </section>

      <section id="red" data-ground="light" className="scroll-mt-12 bg-foreground pt-16 text-background sm:pt-24">
        <div className="page-grid gap-y-12 sm:gap-y-20">
          <h4 className="project-name col-span-12 text-[clamp(4rem,10vw,10rem)] lg:col-span-7">
            {name("red")}
          </h4>
          <ProjectText id="red" className="lg:col-span-5 lg:self-end" />
        </div>
        <RedDemo />
      </section>

      <section id="meapp" data-ground="light" className="scroll-mt-12 bg-highlight py-16 text-background sm:py-24">
        <div className="page-grid gap-y-12">
          <div className="col-span-12 space-y-10 lg:col-span-5 lg:flex lg:flex-col lg:justify-between">
            <h4 className="project-name text-[clamp(4rem,9.5vw,9.5rem)] [font-stretch:110%]">
              {name("meapp")}
            </h4>
            <ProjectText id="meapp" />
          </div>
          <div className="col-span-12 lg:col-span-7">
            <MeappDemo />
          </div>
        </div>
      </section>

      <section id="mom" className="scroll-mt-12 bg-accent pt-16 text-white sm:pt-24">
        <div className="page-grid gap-y-10 pb-16 sm:pb-24">
          <h4 className="project-name col-span-12 text-[clamp(4rem,14vw,14rem)] [font-stretch:125%] lg:col-span-7">
            {name("mom")}
          </h4>
          <ProjectText id="mom" className="lg:col-span-5 lg:self-end" />
        </div>
        <MomDemo />
      </section>
    </article>
  );
}
