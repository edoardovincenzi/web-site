import { useTranslations } from "next-intl";

type Box = [x: number, y: number, width: number, height: number, radius: number, tilt: number];

/** Per app, the same four parts: as each codebase had drawn its own, then as one shared set. In % of the frame. */
const APPS: { before: Box; after: Box }[][] = [
  [
    { before: [8, 5, 84, 9, 0, 0], after: [8, 5, 84, 11, 0, 0] },
    { before: [8, 19, 52, 34, 14, -3], after: [8, 21, 84, 30, 0, 0] },
    { before: [54, 58, 38, 19, 0, 4], after: [8, 56, 39.5, 25, 0, 0] },
    { before: [14, 84, 58, 8, 99, 0], after: [8, 86, 39.5, 9, 0, 0] },
  ],
  [
    { before: [14, 8, 60, 14, 99, 2], after: [8, 5, 84, 11, 0, 0] },
    { before: [30, 50, 62, 24, 0, 0], after: [8, 51, 84, 30, 0, 0] },
    { before: [8, 26, 30, 20, 99, 0], after: [8, 21, 39.5, 25, 0, 0] },
    { before: [8, 82, 34, 12, 6, -4], after: [52.5, 86, 39.5, 9, 0, 0] },
  ],
  [
    { before: [8, 4, 84, 6, 0, -1], after: [8, 5, 84, 11, 0, 0] },
    { before: [8, 15, 34, 66, 8, 0], after: [8, 21, 84, 30, 0, 0] },
    { before: [50, 24, 44, 28, 20, 5], after: [52.5, 56, 39.5, 25, 0, 0] },
    { before: [48, 66, 46, 7, 0, 0], after: [8, 86, 84, 9, 0, 0] },
  ],
];

const vars = (prefix: string, [x, y, width, height, radius, tilt]: Box) => ({
  [`--${prefix}x`]: `${x}%`,
  [`--${prefix}y`]: `${y}%`,
  [`--${prefix}w`]: `${width}%`,
  [`--${prefix}h`]: `${height}%`,
  [`--${prefix}r`]: `${radius}px`,
  [`--${prefix}t`]: `${tilt}deg`,
});

/** Before and after the refactoring. The two radios drive the CSS, with no JavaScript. */
export default function TodubaDemo() {
  const t = useTranslations("ui");

  return (
    <fieldset className="refactor">
      <legend className="sr-only">{t("refactor")}</legend>
      <div aria-hidden="true" className="grid grid-cols-3 gap-2 sm:gap-6">
        {APPS.map((parts, app) => (
          <div key={app} className="relative aspect-[3/5] border-2 border-white sm:aspect-[3/4]">
            {parts.map(({ before, after }, part) => (
              <div
                key={part}
                className="refactor-part"
                style={{ ...vars("b", before), ...vars("a", after), transitionDelay: `${app * 90 + part * 45}ms` }}
              />
            ))}
          </div>
        ))}
      </div>
      <div className="mt-6 flex">
        {(["before", "after"] as const).map((step) => (
          <label
            key={step}
            className="-mr-0.5 cursor-pointer border-2 border-white px-6 py-3 font-semibold has-checked:bg-white has-checked:text-black has-focus-visible:z-10 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-highlight"
          >
            <input type="radio" name="refactor" value={step} defaultChecked={step === "before"} className="sr-only" />
            {t(step)}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
