import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./i18n/request.ts");

const nextConfig: NextConfig = {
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
