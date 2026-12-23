import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

/** One heavy letter on yellow, to read at 16px on light and dark tabs. The PNGs in public/ match it. */
export default async function Icon() {
  const mona = await readFile(join(process.cwd(), "assets/MonaSans-ExpandedExtraBold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#ffe14d",
          color: "#121317",
          fontSize: 66,
          lineHeight: 1,
        }}
      >
        E
      </div>
    ),
    { ...size, fonts: [{ name: "Mona Sans", data: mona, weight: 800 }] }
  );
}
