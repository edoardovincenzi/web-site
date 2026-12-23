"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

interface Props {
  question: string;
  note: string;
  skills: { id: string; label: string }[];
  /** `lead` is shown large, `also` in the sentence below; the others stay folded. */
  needs: { id: string; label: string; lead: string[]; also: string[] }[];
}

/** The visitor picks what they need and sees the few skills it takes. One need is always picked. */
export default function SkillPicker({ question, note, skills, needs }: Props) {
  const t = useTranslations("ui");
  const [picked, setPicked] = useState(needs[0].id);
  const { lead, also } = needs.find(({ id }) => id === picked)!;
  const skillLabel = (id: string) => skills.find((skill) => skill.id === id)!.label;
  const rest = skills.filter(({ id }) => !lead.includes(id) && !also.includes(id));

  return (
    <div className="grid gap-x-6 gap-y-10 lg:grid-cols-12 lg:grid-rows-[auto_1fr]">
      <fieldset className="lg:col-span-4">
        <legend className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{question}</legend>
        <div className="mt-6 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap lg:-ml-3 lg:flex-col lg:items-start lg:gap-1">
          {needs.map(({ id, label }) => (
            <label
              key={id}
              className="flex cursor-pointer items-center border-2 border-card-border px-2 py-2.5 text-sm font-semibold text-muted transition-colors duration-200 hover:text-foreground has-checked:border-highlight has-checked:bg-highlight has-checked:text-black has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-foreground motion-reduce:transition-none sm:px-3 sm:text-base lg:border-0 lg:py-1.5 lg:text-xl"
            >
              <input
                type="radio"
                name="need"
                value={id}
                checked={id === picked}
                onChange={() => setPicked(id)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="lg:col-span-8 lg:row-span-2">
        <div aria-live="polite">
          <ul
            key={picked}
            className="text-[clamp(2.75rem,7vw,7rem)] font-extrabold leading-[0.98] tracking-[-0.02em] [font-stretch:75%]"
          >
            {lead.map((id, i) => (
              <li key={id} className="-mb-[0.14em] overflow-hidden pb-[0.14em]">
                <span className="skill-rise block" style={{ animationDelay: `${i * 50}ms` }}>
                  {skillLabel(id)}
                </span>
              </li>
            ))}
          </ul>
          <p className="mt-8 min-h-[6.5em] max-w-[60ch] text-lg leading-relaxed sm:min-h-[3.25em]">
            {t("skillsAlso", { skills: also.map(skillLabel).join(", ") })}
          </p>
        </div>
        <details className="group mt-4">
          <summary className="link w-fit cursor-pointer list-none py-2 text-muted hover:text-foreground [&::-webkit-details-marker]:hidden">
            {t("skillsRest", { count: rest.length })}
          </summary>
          <p className="mt-2 max-w-[70ch] leading-relaxed text-muted">{rest.map(({ label }) => label).join(", ")}.</p>
        </details>
      </div>

      <p className="max-w-[44ch] leading-relaxed text-muted lg:col-span-4 lg:col-start-1 lg:row-start-2 lg:pr-10">{note}</p>
    </div>
  );
}
