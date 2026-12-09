import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  // 95 is used for the full-bleed auth artwork, so it stays sharp on large and retina screens.
  images: { qualities: [75, 95] },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
