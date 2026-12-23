import { EMAIL } from "@/components/ContactSection";
import { SKILLS } from "@/components/SkillsSection";
import en from "@/locales/en.json";

export const dynamic = "force-static";

const SITE_URL = "https://www.edoardovincenzi.com";

const list = (items: string[]) => items.map((item) => `- ${item}`).join("\n");

/** The whole profile as English Markdown, for agents: nothing folded, no language to pick. */
export function GET() {
  const { hero, metadata, about, experience, projects, skills, education } = en;
  const names: Record<string, string> = skills.names;

  const jobs = experience.items.map(({ role, company, period, points }) =>
    [`### ${role}, ${company}`, period, points.length ? list(points) : "The projects are listed under Freelance projects."].join("\n\n"),
  );
  const freelance = Object.values(projects.items).map(({ name, kind, points }) =>
    [`### ${name}`, kind, list(points)].filter(Boolean).join("\n\n"),
  );

  const text = [
    "# Edoardo Vincenzi",
    `> ${hero.title}. ${metadata.description}`,
    hero.tagline,
    hero.availability,
    "## Contact",
    list([
      `Email: ${EMAIL}`,
      `[Website](${SITE_URL})`,
      "[LinkedIn](https://www.linkedin.com/in/edoardo-vincenzi)",
      "[GitHub](https://github.com/edoardovincenzi)",
      `[CV in English (PDF)](${SITE_URL}${hero.cvHref})`,
      `[CV in Italian (PDF)](${SITE_URL}/Edoardo%20Vincenzi%20CV%20IT.pdf)`,
    ]),
    `## ${experience.sectionTitle}`,
    ...jobs,
    `## ${projects.index}`,
    ...freelance,
    `## ${about.sectionTitle}`,
    about.p1,
    about.p2,
    about.p3,
    `## ${skills.sectionTitle}`,
    list(SKILLS.map((id) => names[id] ?? id)),
    skills.languages,
    `## ${education.groupEducation}`,
    list(education.formal.map(({ role, company, period, description }) => `${role}, ${company} (${period}). ${description}`)),
    `## ${education.groupCourses}`,
    list(education.courses.map(({ role, company }) => `${role}, ${company}`)),
  ].join("\n\n");

  return new Response(`${text}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
