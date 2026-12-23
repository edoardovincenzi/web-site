"use client";

import SectionLinks from "@/components/SectionLinks";
import { useCurrentSection } from "@/lib/useCurrentSection";

interface Props {
  company: string;
  period: string;
  label: string;
  projects: { id: string; label: string }[];
}

/** The freelance bar: stays under the navbar and marks the project being read. */
export default function ProjectIndex({ company, period, label, projects }: Props) {
  const current = useCurrentSection(projects);
  const currentProject = projects.find(({ id }) => id === current);

  return (
    <div className="sticky top-16 z-20 bg-background">
      <div className="page-grid h-12 items-center">
        <p aria-hidden="true" className="col-span-12 flex items-center justify-between gap-4 md:col-span-4 lg:col-span-3">
          <span className="font-semibold">{company}</span>
          <span className="md:hidden">
            {currentProject ? (
              <span className="bg-highlight px-2 py-1 font-semibold text-black">{currentProject.label}</span>
            ) : (
              <span className="text-muted">{period}</span>
            )}
          </span>
        </p>
        <nav aria-label={label} className="col-span-8 hidden gap-1 md:-ml-2 md:flex lg:-ml-3 lg:col-span-9">
          <SectionLinks links={projects} />
        </nav>
      </div>
    </div>
  );
}
