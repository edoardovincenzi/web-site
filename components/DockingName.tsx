"use client";

import { domAnimation, LazyMotion, transform, useMotionValue, useReducedMotion, useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useEffect, useRef, useState } from "react";

const DOCKED_FONT_SIZE = 18;

interface Path {
  scroll: number[];
  y: number[];
  scale: number[];
}

/**
 * The hero name shrinks into the navbar as the page scrolls and becomes the logo.
 * A copy of the h1 lives in the header, laid exactly over the original, which
 * globals.css hides once this one is in place (`data-docking`).
 *
 * Its bottom edge tracks the scroll the whole way, so it never touches the text
 * below. Its top edge waits under the navbar until the name is twice the logo
 * size, so it never covers the nav links.
 */
export default function DockingName() {
  const linkRef = useRef<HTMLAnchorElement>(null);
  const [ready, setReady] = useState(false);
  const reduceMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const path = useMotionValue<Path>({ scroll: [0, 1], y: [0, 0], scale: [1, 1] });

  const y = useTransform(() => transform(scrollY.get(), path.get().scroll, path.get().y));
  const scale = useTransform(() => transform(scrollY.get(), path.get().scroll, path.get().scale));
  // Reduced motion: the h1 scrolls away normally, then the finished logo appears.
  const docked = useTransform(() => (scrollY.get() >= path.get().scroll.at(-1)! ? 1 : 0));

  useEffect(() => {
    const title = document.querySelector("h1");
    const link = linkRef.current;
    if (!title || !link) return;

    const observer = new ResizeObserver(() => {
      const height = title.offsetHeight;
      const small = DOCKED_FONT_SIZE / parseFloat(getComputedStyle(title).fontSize);
      // The header is sticky at the very top, so link offsets double as page offsets.
      const linkTop = link.getBoundingClientRect().top - link.closest("header")!.getBoundingClientRect().top;
      const start = title.getBoundingClientRect().top + window.scrollY - linkTop;
      const end = (link.offsetHeight - height * small) / 2;
      path.set({
        scroll: [0, height * (1 - 2 * small), start + height - (end + height * small)],
        y: reduceMotion ? [end, end, end] : [start, start, end],
        scale: reduceMotion ? [small, small, small] : [1, 2 * small, small],
      });
      setReady(true);
    });
    observer.observe(title);
    observer.observe(link);
    return () => observer.disconnect();
  }, [path, reduceMotion]);

  return (
    <a
      ref={linkRef}
      href="#"
      data-docking={ready && !reduceMotion ? "" : undefined}
      className="relative block h-10 w-21"
    >
      <LazyMotion features={domAnimation} strict>
        <m.span
          style={{ y, scale, opacity: reduceMotion ? docked : Number(ready) }}
          className="hero-name pointer-events-none absolute left-0 top-0 origin-top-left whitespace-nowrap"
        >
          <span className="block">Edoardo</span>{" "}
          <span className="block">Vincenzi</span>
        </m.span>
      </LazyMotion>
    </a>
  );
}
