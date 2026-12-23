"use client";

import { useCurrentSection } from "@/lib/useCurrentSection";

/** Links of the navbar and of the freelance bar, with the section being read marked in yellow. */
export default function SectionLinks({ links }: { links: { id: string; label: string }[] }) {
  const current = useCurrentSection(links);

  return links.map(({ id, label }) => (
    <a key={id} href={`#${id}`} aria-current={id === current ? "true" : undefined} className="nav-link">
      {label}
    </a>
  ));
}
