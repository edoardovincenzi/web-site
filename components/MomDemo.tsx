"use client";

import { useFormatter, useTranslations } from "next-intl";
import { useState } from "react";

const MIDDLE_RATE = 0.04;
const TOP_RATE = 0.06;
/** Back to front: the lower the rate, the more solid its area. */
const CURVES = [
  { rate: TOP_RATE, opacity: 0.25 },
  { rate: MIDDLE_RATE, opacity: 0.45 },
  { rate: 0.02, opacity: 1 },
];
const MAX_MONTHLY = 500;
const STEPS = 40; // points per curve

/** Value of a monthly deposit after some months at a constant yearly rate. */
function futureValue(monthly: number, rate: number, months: number) {
  return monthly * (((1 + rate / 12) ** months - 1) / (rate / 12));
}

export default function MomDemo() {
  const t = useTranslations("ui");
  const format = useFormatter();
  const [monthly, setMonthly] = useState(300);
  const [years, setYears] = useState(20);

  const months = years * 12;
  const euro = (value: number) => format.number(value, { style: "currency", currency: "EUR", maximumFractionDigits: 0 });
  // The scale follows the duration, not the deposit: a bigger deposit has to look bigger.
  const top = futureValue(MAX_MONTHLY, TOP_RATE, months);
  const area = (rate: number) => {
    const points = Array.from({ length: STEPS + 1 }, (_, i) => {
      const value = futureValue(monthly, rate, (months * i) / STEPS);
      return `${((i / STEPS) * 100).toFixed(2)} ${(100 - (value / top) * 96).toFixed(2)}`;
    });
    return `M${points.join("L")}L100 100L0 100Z`;
  };

  const sliders = [
    { label: t("monthly"), value: monthly, set: setMonthly, min: 50, max: MAX_MONTHLY, step: 10, text: t("monthlyValue", { amount: euro(monthly) }) },
    { label: t("years"), value: years, set: setYears, min: 5, max: 40, step: 1, text: t("yearsValue", { years }) },
  ];

  return (
    <div>
      <div className="page-grid gap-y-8">
        <p className="col-span-12">
          <output className="block text-[clamp(4.5rem,21vw,21rem)] font-extrabold leading-[0.85] tabular-nums [font-stretch:75%]">
            {euro(futureValue(monthly, MIDDLE_RATE, months))}
          </output>{" "}
          <span className="mt-4 block text-lg sm:text-xl">
            {t("outcome")}. {t("paid")}: {euro(monthly * months)}.
          </span>
        </p>
        {sliders.map(({ label, value, set, min, max, step, text }) => (
          <label key={label} className="col-span-12 md:col-span-6">
            <span className="flex justify-between gap-4 font-semibold">
              {label} <span className="tabular-nums">{text}</span>
            </span>
            <input
              type="range"
              min={min}
              max={max}
              step={step}
              value={value}
              onChange={(e) => set(e.target.valueAsNumber)}
              aria-label={label}
              aria-valuetext={text}
              className="slider mt-3"
            />
          </label>
        ))}
        <p className="col-span-12">{t("note")}</p>
      </div>
      <svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none" className="mt-4 block h-[42svh] w-full">
        {CURVES.map(({ rate, opacity }) => (
          <path key={rate} d={area(rate)} fill="#fff" fillOpacity={opacity} />
        ))}
      </svg>
    </div>
  );
}
