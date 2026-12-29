import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // The site serves static images and generated metadata images only.
  images: { unoptimized: true },
  experimental: {
    sri: { algorithm: "sha384" },
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            // Also covers error pages. The homepage adds a nonce policy in proxy.ts.
            key: "Content-Security-Policy",
            value: "base-uri 'none'; frame-ancestors 'none'; form-action 'none'; object-src 'none'; script-src-attr 'none'",
          },
          { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
          { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(), payment=(), usb=()" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        // Unknown paths go home. The generated image routes have no file
        // extension, so they must be excluded or social previews break.
        source: "/:path((?!opengraph-image|icon)[^.]+)",
        destination: "/",
        permanent: false,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
