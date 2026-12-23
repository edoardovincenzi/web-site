import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Edoardo Vincenzi, Senior Software Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const mona = await readFile(join(process.cwd(), "assets/MonaSans-ExpandedExtraBold.ttf"));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 60,
          background: "#2238ff",
          color: "#fff",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 226,
            lineHeight: 0.95,
            letterSpacing: -7,
          }}
        >
          <span>Edoardo</span>
          <span>Vincenzi</span>
        </div>
        <div style={{ display: "flex", fontSize: 36 }}>Senior Software Engineer</div>
      </div>
    ),
    { ...size, fonts: [{ name: "Mona Sans", data: mona, weight: 800 }] }
  );
}
