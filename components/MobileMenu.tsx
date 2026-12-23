"use client";

import { type CSSProperties, useRef } from "react";
import { useCurrentSection } from "@/lib/useCurrentSection";

interface Props {
  label: string;
  closeLabel: string;
  links: { id: string; label: string }[];
}

/** Full-screen menu on the native popover: Esc, focus return and top layer come for free. */
export default function MobileMenu({ label, closeLabel, links }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const current = useCurrentSection(links);

  return (
    <div className="md:hidden">
      <button type="button" popoverTarget="menu" className="cursor-pointer py-2 font-semibold">
        {label}
      </button>
      <div ref={ref} id="menu" popover="auto" className="m-0 h-dvh max-h-none w-full max-w-none bg-accent text-white">
        <nav aria-label={label} className="flex min-h-full flex-col px-5 pb-8 pt-3">
          <button
            type="button"
            popoverTarget="menu"
            popoverTargetAction="hide"
            className="cursor-pointer self-end py-2 font-semibold"
          >
            {closeLabel}
          </button>
          <ul className="mt-auto space-y-3">
            {links.map(({ id, label }, i) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={id === current ? "true" : undefined}
                  onClick={() => ref.current?.hidePopover()}
                  style={{ "--i": i } as CSSProperties}
                  className="menu-link block w-fit py-1 aria-[current]:bg-highlight aria-[current]:px-2 aria-[current]:text-black text-[clamp(2.5rem,14vw,5rem)] font-extrabold leading-none tracking-[-0.02em] [font-stretch:75%]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
