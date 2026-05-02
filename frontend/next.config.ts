import type { NextConfig } from "next";

/** Pin Turbopack root so Next doesn't pick the repo-root lockfile by mistake. */
const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },
};

export default nextConfig;
