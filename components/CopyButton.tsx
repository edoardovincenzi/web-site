"use client";

import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

const RESET_AFTER = 2000;

type Status = "copy" | "copied" | "copyFailed";

export default function CopyButton({ text }: { text: string }) {
  const t = useTranslations("ui");
  const [status, setStatus] = useState<Status>("copy");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function copy() {
    let result: Status = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      result = "copyFailed";
    }
    setStatus(result);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("copy"), RESET_AFTER);
  }

  // All labels share one grid cell, so the button keeps the width of the longest.
  // At rest the result waits below; it rolls up into place as "copy" leaves above.
  const roll =
    "col-start-1 row-start-1 flex items-center justify-center gap-2 py-3 transition duration-400 ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none";
  const place = (label: Status) => {
    if (label === status) return "";
    return label === "copy" ? "-translate-y-full opacity-0" : "translate-y-full opacity-0";
  };

  return (
    <>
      <button
        type="button"
        onClick={copy}
        aria-label={t("copy")}
        className="grid cursor-pointer overflow-hidden bg-white px-6 font-semibold text-black transition-[background-color,scale] duration-200 hover:bg-highlight active:scale-95 motion-reduce:transition-none"
      >
        <span className={`${roll} ${place("copy")}`}>{t("copy")}</span>
        <span className={`${roll} ${place("copied")}`}>
          <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="size-5">
            <path
              d="m4 12.5 5.5 5.5L20 6.5"
              pathLength={1}
              strokeDasharray={1}
              className={`motion-reduce:transition-none ${
                status === "copied"
                  ? "transition-[stroke-dashoffset] delay-200 duration-300 [stroke-dashoffset:0]"
                  : "[stroke-dashoffset:1]"
              }`}
            />
          </svg>
          {t("copied")}
        </span>
        <span className={`${roll} ${place("copyFailed")}`}>{t("copyFailed")}</span>
      </button>
      <span role="status" className="sr-only">
        {status !== "copy" && t(status)}
      </span>
    </>
  );
}
