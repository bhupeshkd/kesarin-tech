import type { NextConfig } from "next";

// GitHub Pages (static export) is opt-in so the normal server build/deploy
// (Vercel or `next start`, with /admin + /api) is completely unaffected.
// The Pages workflow sets GITHUB_PAGES=true and exports the marketing site
// only; the /admin and /api routes are excluded by the workflow before build.
const isGithubPages = process.env.GITHUB_PAGES === "true";

export const PAGES_BASE_PATH = isGithubPages ? "/kesarin-tech" : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Tree-shake icon + drei imports for smaller client bundles
  experimental: {
    optimizePackageImports: ["lucide-react", "@react-three/drei"],
  },
  ...(isGithubPages
    ? {
        output: "export" as const,
        basePath: PAGES_BASE_PATH,
        assetPrefix: PAGES_BASE_PATH,
        images: { unoptimized: true },
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
