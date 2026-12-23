import { useTranslations } from "next-intl";
import BuildRace from "@/components/BuildRace";
import FreelanceProjects from "@/components/FreelanceProjects";

interface Job {
  period: string;
  role: string;
  company: string;
  points: string[];
}

function Points({ points, className }: { points: string[]; className: string }) {
  return (
    <ul className={`max-w-[60ch] space-y-4 text-lg leading-relaxed ${className}`}>
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
  );
}

/** Newest first: freelance with its projects, Primaton in full, earlier jobs as rows that open. */
export default function ExperienceSection() {
  const t = useTranslations("experience");
  const [freelance, primaton, ...earlier] = t.raw("items") as Job[];

  return (
    <section id="experience" aria-labelledby="experience-heading" className="py-24 sm:py-36">
      <div className="page-grid pb-14 sm:pb-20">
        <h2 id="experience-heading" className="section-title col-span-12">
          {t("sectionTitle")}
        </h2>
      </div>

      <FreelanceProjects company={freelance.company} role={freelance.role} period={freelance.period} />

      <div className="page-grid gap-y-16 pt-20 sm:pt-28">
        <article className="col-span-12 grid gap-x-6 gap-y-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h3 className="company-name">{primaton.company}</h3>
            <p className="mt-4 text-lg text-accent-light">{primaton.role}</p>
            <p className="text-lg text-muted">{primaton.period}</p>
          </div>
          <Points points={primaton.points} className="lg:col-span-5" />
          <div className="lg:col-span-12">
            <BuildRace />
          </div>
        </article>

        <ul className="col-span-12 border-b border-card-border">
          {earlier.map((job) => (
            <li key={job.period} className="border-t border-card-border">
              <details className="group">
                <summary className="grid cursor-pointer list-none grid-cols-[1fr_auto] items-baseline gap-x-6 py-5 hover:text-highlight lg:grid-cols-12 [&::-webkit-details-marker]:hidden">
                  <h3 className="text-2xl font-semibold leading-tight tracking-tight sm:text-3xl lg:col-span-5">
                    {job.company}
                  </h3>{" "}
                  <span className="col-start-1 text-muted lg:col-span-4 lg:col-start-auto">{job.role}</span>{" "}
                  <span className="col-start-1 text-muted lg:col-span-2 lg:col-start-auto">{job.period}</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="col-start-2 row-start-1 size-6 self-center justify-self-end transition-transform group-open:rotate-45 motion-reduce:transition-none lg:col-start-12"
                  >
                    <path d="M12 3V21M3 12H21" />
                  </svg>
                </summary>
                <div className="pb-10 pt-2 lg:grid lg:grid-cols-12 lg:gap-x-6">
                  <Points points={job.points} className="lg:col-span-7 lg:col-start-6" />
                </div>
              </details>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
