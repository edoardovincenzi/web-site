import { useTranslations } from "next-intl";

interface EducationItem {
  period?: string;
  role: string;
  company: string;
  description?: string;
}

export default function EducationSection() {
  const t = useTranslations("education");
  const groups = [
    { title: t("groupEducation"), items: t.raw("formal") as EducationItem[] },
    { title: t("groupCourses"), items: t.raw("courses") as EducationItem[] },
  ];

  return (
    <section id="education" aria-labelledby="education-heading" className="page-grid gap-y-16 py-24 sm:py-36">
      <h2 id="education-heading" className="section-title col-span-12">
        {t("sectionTitle")}
      </h2>
      {groups.map((group) => (
        <div key={group.title} className="col-span-12 lg:col-span-6">
          <h3 className="mb-8 text-2xl font-semibold tracking-tight sm:text-4xl">{group.title}</h3>
          <ul className="space-y-8">
            {group.items.map((item) => (
              <li key={item.role} className="max-w-[56ch]">
                <h4 className="text-lg font-semibold">{item.role}</h4>
                <p className="text-accent-light">{item.company}</p>
                {item.period && <p className="text-muted">{item.period}</p>}
                {item.description && <p className="mt-2 leading-relaxed text-muted">{item.description}</p>}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
