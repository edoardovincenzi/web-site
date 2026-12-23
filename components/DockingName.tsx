"use client";

import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";

const LOGO_HEIGHT = 1.935; // rem: two lines of 1.125rem type
const STICKS_AFTER = 2.5325; // rem of scroll, on top of the name's height, before `.docking` sticks

/**
 * The hero name shrinks into the navbar as the page scrolls and becomes the logo.
 * This copy lies exactly over the h1, which globals.css hides.
 *
 * The browser does the moving: the copy scrolls with the page until `sticky`
 * holds it in the navbar, so it cannot lag behind the scroll, which phones run
 * apart from JavaScript. Only its size is set here, from the bottom edge up.
 *
 * Its top edge waits under the navbar until the name is twice the logo size, so
 * it never covers the nav links.
 */
export default function DockingName() {
  const nameRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    if (!name) return;
    const reduceMotion = prefersReducedMotion();
    let height = 0;
    let small = 0;
    let middle = 0;
    let end = 0;

    const follow = () => {
      const y = Math.min(Math.max(window.scrollY, 0), end);
      const docked = y === end;
      const scale = y < middle ? 1 - y / height : small * (1 + (end - y) / (end - middle));
      name.style.transform = `scale(${reduceMotion ? small : scale})`;
      // Resized as a picture while it moves, drawn again as sharp text once docked.
      name.style.willChange = docked ? "auto" : "transform";
      if (reduceMotion) name.style.opacity = docked ? "1" : "0";
    };

    const observer = new ResizeObserver(() => {
      const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
      height = name.offsetHeight;
      small = (LOGO_HEIGHT * rem) / height;
      middle = height - 2 * LOGO_HEIGHT * rem;
      end = height + STICKS_AFTER * rem;
      follow();
    });
    observer.observe(name);
    window.addEventListener("scroll", follow, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", follow);
    };
  }, []);

  return (
    <div aria-hidden="true" className="docking">
      <div className="page-grid">
        <span ref={nameRef} className="docking-name hero-name col-span-12 w-fit origin-bottom-left whitespace-nowrap">
          <span className="block">Edoardo</span> <span className="block">Vincenzi</span>
        </span>
      </div>
    </div>
  );
}
