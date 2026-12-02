import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        // Thumbnails keep their file names when regenerated, so cache them for a day (not forever),
        // then serve the cached copy while checking for a new one in the background.
        source: "/thumbs/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" }],
      },
    ];
  },
};

export default nextConfig;
