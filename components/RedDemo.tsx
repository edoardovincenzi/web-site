"use client";

import { useTranslations } from "next-intl";
import { type MouseEvent, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/prefersReducedMotion";

const STAGES = 7;
const STAGE_TIME = 1800; // ms on each stage while playing

/** One shape per user role, and what the role does at each stage: 2 acts, 1 follows, 0 is not involved. */
const ROLES = [
  { shape: <circle cx="50" cy="50" r="46" />, part: [2, 1, 0, 0, 1, 1, 2] },
  { shape: <path d="M6 6H94V94H6Z" />, part: [1, 2, 1, 2, 1, 2, 1] },
  { shape: <path d="M50 6L96 94H4Z" />, part: [0, 1, 2, 1, 1, 0, 0] },
  { shape: <path d="M6 94V50A44 44 0 0 1 94 50V94Z" />, part: [1, 0, 0, 1, 2, 0, 1] },
];
const SIZES = ["scale-[0.12]", "scale-[0.4]", "scale-90"];

/**
 * A claim going through its stages. It plays once by itself when it comes into
 * view, and stops at the last stage or as soon as the visitor picks one.
 */
export default function RedDemo() {
  const t = useTranslations("ui");
  const roles = t.raw("claimRoles") as string[];
  const stages = t.raw("claimStages") as string[];
  const boardRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [stage, setStage] = useState(1);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setVisible(entry.isIntersecting);
        if (started.current || entry.intersectionRatio < 0.5) return;
        started.current = true;
        if (!prefersReducedMotion()) setPlaying(true);
      },
      { threshold: [0, 0.5] },
    );
    observer.observe(board);
    return () => observer.disconnect();
  }, []);

  // Out of sight, the claim waits.
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(() => {
      const next = stage + 1;
      setStage(next);
      if (next === STAGES) setPlaying(false);
    }, STAGE_TIME);
    return () => clearTimeout(timer);
  }, [playing, visible, stage]);

  function pick(value: number) {
    started.current = true;
    setPlaying(false);
    setStage(value);
  }

  function togglePlay() {
    started.current = true;
    if (!playing && stage === STAGES) setStage(1);
    setPlaying(!playing);
  }

  // The columns are clickable too; keyboard and screen readers use the slider.
  function pickColumn(event: MouseEvent<HTMLElement>) {
    const column = (event.target as Element).closest<SVGElement>("[data-stage]");
    if (column) pick(Number(column.dataset.stage));
  }

  const leadRole = ROLES.findIndex(({ part }) => part[stage - 1] === 2);
  const leadText = t("stageLead", { role: roles[leadRole] });

  return (
    <div className="page-grid items-center gap-y-8 py-16 sm:py-24">
      <div ref={boardRef} className="col-span-12 grid grid-cols-7 items-center gap-x-1.5 gap-y-1 sm:gap-x-4 lg:col-span-9 lg:grid-cols-[8rem_repeat(7,minmax(0,1fr))] lg:gap-y-3">
        <div aria-hidden="true" onClick={pickColumn} className="contents">
          {ROLES.map(({ shape, part }, role) => (
            <div key={role} className="contents">
              <p className={`col-span-7 font-semibold lg:col-span-1 ${role === leadRole ? "text-accent" : ""}`}>
                {roles[role]}
              </p>
              {part.map((involvement, i) => (
                <svg
                  key={i}
                  data-stage={i + 1}
                  viewBox="0 0 100 100"
                  fill={i < stage ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth={involvement ? 3 : 12}
                  className={`w-full cursor-pointer transition-[color,scale] duration-300 motion-reduce:transition-none ${
                    SIZES[involvement]
                  } ${i + 1 === stage ? "text-accent" : ""}`}
                >
                  {shape}
                </svg>
              ))}
            </div>
          ))}
        </div>
        <input
          type="range"
          min={1}
          max={STAGES}
          value={stage}
          onChange={(e) => pick(e.target.valueAsNumber)}
          aria-label={t("stage")}
          aria-valuetext={`${t("stageOf", { stage })}: ${stages[stage - 1]}. ${leadText}`}
          className="slider slider-stages col-span-7 mt-2 lg:col-start-2"
        />
      </div>

      <div className="col-span-12 lg:col-span-3">
        <div aria-hidden="true" className="flex items-end gap-5 lg:block">
          <p className="text-[clamp(6rem,20vw,20rem)] font-extrabold leading-[0.78] tabular-nums text-accent [font-stretch:75%]">
            {stage}
          </p>
          <div className="lg:mt-8">
            <p className="text-2xl font-semibold leading-tight tracking-tight sm:text-4xl">{stages[stage - 1]}</p>
            <p className="text-lg">{leadText}</p>
          </div>
        </div>
        <p className="mt-4">{t("stageNote")}</p>
        <button type="button" className="demo-button demo-button-dark mt-6" onClick={togglePlay}>
          {t(playing ? "stageStop" : "stagePlay")}
        </button>
      </div>
    </div>
  );
}
