"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

const BUILDS = [
  { label: "buildBefore", duration: 6000 },
  { label: "buildAfter", duration: 300 },
] as const;

/** Before/after build times: bars are to scale and play at real speed. */
export default function BuildRace() {
  const t = useTranslations("ui");
  const [run, setRun] = useState(0);

  return (
    <div className="mt-4">
      {BUILDS.map(({ label, duration }) => (
        <div key={label} className="mb-6">
          <p className="mb-2 font-medium">{t(label)}</p>
          <div aria-hidden="true" className="h-14 bg-card-border sm:h-24" style={{ width: `${duration / 60}%` }}>
            <div
              key={run}
              className="h-full origin-left bg-white"
              style={run ? { animation: `build ${duration}ms linear` } : undefined}
            />
          </div>
        </div>
      ))}
      <button
        type="button"
        onClick={() => setRun(run + 1)}
        className="demo-button"
      >
        {t("buildRun")}
      </button>
    </div>
  );
}
