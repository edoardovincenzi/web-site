"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

const SHIRT = "M-9-22 L-30-12 -38 8 -24 14 -20 6V32H20V6L24 14 38 8 30-12 9-22C6-13-6-13-9-22Z";
const SLOTS = 10; // garments per back office
const START = 4; // already waiting for pickup
const OFFICES = [20, 300]; // y of the two windows

const slot = (office: number, i: number) => ({
  x: 478 + (i % 5) * 88,
  y: OFFICES[office] + 84 + Math.floor(i / 5) * 98,
  scale: 0.9,
});
const PHONE = { x: 135, y: 270, scale: 2.3 };
const ARRIVAL_SLOT = 2; // where the first office receives garments
const ARRIVALS = slot(0, ARRIVAL_SLOT);

type Place = typeof PHONE;
const css = ({ x, y, scale }: Place) => `translate(${x}px, ${y}px) scale(${scale})`;

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** A garment sent from the app is received by one back office, then waits for pickup in the other. */
export default function MeappDemo() {
  const t = useTranslations("ui");
  const svgRef = useRef<SVGSVGElement>(null);
  const flyingRef = useRef<SVGPathElement>(null);
  const queue = useRef(0);
  const count = useRef(START);
  const [onPhone, setOnPhone] = useState(true);
  const [arrived, setArrived] = useState(false);
  const [ready, setReady] = useState(START);

  /** Moves the travelling garment, lifting it halfway so it reads as carried, not slid. */
  function fly(from: Place, to: Place, duration: number) {
    const middle = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 40, scale: (from.scale + to.scale) / 2 + 0.3 };
    return flyingRef.current!.animate(
      [
        { transform: css(from), opacity: 1, easing: "cubic-bezier(0.5, 0, 0.8, 0.6)" },
        { transform: css(middle), opacity: 1, easing: "cubic-bezier(0.2, 0.4, 0.3, 1)" },
        { transform: css(to), opacity: 1 },
      ],
      { duration, fill: "forwards" },
    ).finished;
  }

  async function send() {
    queue.current++;
    if (queue.current > 1) return; // the loop below picks it up
    const still = prefersReducedMotion();
    while (queue.current > 0) {
      if (count.current === SLOTS) count.current = 0; // a full batch has been picked up
      setReady(count.current);
      if (!still) {
        try {
          setOnPhone(false);
          await fly(PHONE, ARRIVALS, 900);
          setArrived(true);
          setOnPhone(true);
          await fly(ARRIVALS, ARRIVALS, 350);
          setArrived(false);
          await fly(ARRIVALS, slot(1, count.current), 800);
        } catch {
          return; // unmounted halfway
        }
      }
      count.current++;
      setReady(count.current);
      flyingRef.current?.getAnimations().forEach((animation) => animation.cancel());
      queue.current--;
    }
  }

  // The first garment leaves by itself, once, when the drawing comes into view.
  const sendRef = useRef(send);
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        sendRef.current();
      },
      { threshold: 0.7 },
    );
    observer.observe(svg);
    return () => observer.disconnect();
  }, []);

  const isFilled = (office: number, i: number) => (office === 0 ? arrived && i === ARRIVAL_SLOT : i < ready);

  return (
    <div>
      <svg
        ref={svgRef}
        aria-hidden="true"
        viewBox="0 0 900 560"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinejoin="round"
        className="w-full"
      >
        <rect x="20" y="70" width="230" height="440" rx="34" />
        <path d="M100 96H170" />
        <path
          d={SHIRT}
          vectorEffect="non-scaling-stroke"
          fill="currentColor"
          style={{ transform: css(onPhone ? PHONE : { ...PHONE, scale: 0 }), opacity: onPhone ? 1 : 0 }}
          className={onPhone ? "transition-transform duration-500 motion-reduce:transition-none" : ""}
        />
        <path d="M50 420H220V470H50Z" fill={onPhone ? "currentColor" : "none"} />
        <path d="M262 200H312M600 270V290" strokeDasharray="1 10" strokeLinecap="round" />

        {OFFICES.map((y, office) => (
          <g key={y}>
            <path transform={`translate(320 ${y})`} d="M0 0H560V240H0ZM0 36H560M110 36V240M22 66H88M22 92H72M22 118H80" />
            {Array.from({ length: SLOTS }, (_, i) => (
              <path
                key={i}
                d={SHIRT}
                vectorEffect="non-scaling-stroke"
                style={{ transform: css(slot(office, i)) }}
                fill={isFilled(office, i) ? "currentColor" : "none"}
              />
            ))}
          </g>
        ))}
        <path ref={flyingRef} d={SHIRT} vectorEffect="non-scaling-stroke" fill="currentColor" opacity="0" />
      </svg>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button type="button" className="demo-button demo-button-dark" onClick={send}>
          {t("garmentSend")}
        </button>
        <p role="status">{t("garmentReady", { count: ready })}</p>
      </div>
    </div>
  );
}
