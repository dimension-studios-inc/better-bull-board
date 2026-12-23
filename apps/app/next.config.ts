import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  transpilePackages: ["@better-bull-board/ui"],
  rewrites: () =>
    Promise.resolve([
      { source: "/healthz", destination: "/health" },
      { source: "/ping", destination: "/health" },
      { source: "/health/live", destination: "/live" },
    ]),
  logging: process.env.ENV === "development" ? false : undefined,
  output: "standalone",
  // The image is one executable: sharp cannot load in it, nor the optimizer write its cache.
  images: { unoptimized: true },
}

export default nextConfig
