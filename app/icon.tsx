import { ImageResponse } from "next/og";

export const size = { width: 64, height: 64 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "linear-gradient(90deg, #121317 50%, #2238ff 50%)",
          color: "#fff",
          fontSize: 40,
          fontWeight: 700,
          letterSpacing: -2,
        }}
      >
        EV
      </div>
    ),
    { ...size }
  );
}
