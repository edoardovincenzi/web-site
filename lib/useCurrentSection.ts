import { useEffect, useState } from "react";

/** Id of the section being read, if any. `links` must keep its identity between renders. */
export function useCurrentSection(links: { id: string }[]) {
  const [current, setCurrent] = useState<string>();

  useEffect(() => {
    // Watches a single line, 40% down the viewport: at most one section crosses it.
    const observer = new IntersectionObserver(
      (entries) => {
        const entered = entries.find((entry) => entry.isIntersecting);
        if (entered) setCurrent(entered.target.id);
        else setCurrent((id) => (entries.some((entry) => entry.target.id === id) ? undefined : id));
      },
      { rootMargin: "-40% 0px -60% 0px" },
    );
    links.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });
    return () => observer.disconnect();
  }, [links]);

  return current;
}
