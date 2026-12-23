import { useTranslations } from "next-intl";
import SkillPicker from "@/components/SkillPicker";

/** Every skill. Names that need translating are keys of `skills.names`. */
export const SKILLS = [
  "React", "TypeScript", "Next.js", "JavaScript", "microfrontends", "Monorepo", "Node.js",
  "accessibility", "Module Federation", "NestJS", "PostgreSQL", "React Native",
  "Figma", "Tailwind CSS", "TanStack Query", "Server-Sent Events", "Storybook", "Playwright",
  "Vitest", "React Testing Library", "Cypress", "Mock Service Worker", "userFlows", "HTML", "CSS",
  "Zustand", "Redux", "Redux-Saga", "Vue.js", "Express", "shadcn/ui", "Material UI", "Ant Design",
  "Styled Components", "NextAuth.js", "OpenID Connect", "roles", "i18n", "Vercel AI SDK",
  "Claude Code", "OpenAI Codex", "AWS EC2", "Vercel", "Git", "C#/.NET", "jQuery",
];

/** What a visitor may need, keyed as in `skills.needs`. The first is picked on load; four leads each keep the height steady. */
const NEEDS = {
  rebuild: {
    lead: ["React", "Next.js", "microfrontends", "Monorepo"],
    also: ["TypeScript", "JavaScript", "Module Federation", "TanStack Query", "Storybook", "Playwright", "Vitest", "React Testing Library"],
  },
  fullStack: {
    lead: ["React", "Next.js", "Node.js", "PostgreSQL"],
    also: ["TypeScript", "NestJS", "Express", "Tailwind CSS", "NextAuth.js", "OpenID Connect", "roles", "Vercel"],
  },
  mobile: {
    lead: ["React Native", "React", "TypeScript", "Figma"],
    also: ["TanStack Query", "Zustand", "userFlows"],
  },
  realTime: {
    lead: ["Server-Sent Events", "React", "TypeScript", "Node.js"],
    also: ["TanStack Query", "Zustand"],
  },
  designSystem: {
    lead: ["Figma", "Storybook", "Tailwind CSS", "accessibility"],
    also: ["React", "TypeScript", "CSS", "shadcn/ui", "Material UI", "userFlows"],
  },
  ai: {
    lead: ["Vercel AI SDK", "Next.js", "TypeScript", "Node.js"],
    also: ["Claude Code", "OpenAI Codex"],
  },
};

export default function SkillsSection() {
  const t = useTranslations("skills");
  const names = t.raw("names") as Record<string, string>;

  return (
    <section id="skills" aria-labelledby="skills-heading" className="page-grid gap-y-10 py-16 sm:gap-y-16">
      <h2 id="skills-heading" className="section-title col-span-12">
        {t("sectionTitle")}
      </h2>
      <div className="col-span-12">
        <SkillPicker
          question={t("question")}
          note={t("note")}
          skills={SKILLS.map((id) => ({ id, label: names[id] ?? id }))}
          needs={Object.entries(NEEDS).map(([id, uses]) => ({ id, label: t(`needs.${id}`), ...uses }))}
        />
      </div>
      <p className="col-span-12 text-lg text-muted">{t("languages")}</p>
    </section>
  );
}
