import type { NextConfig } from "next";

// STATIC_EXPORT=1 builds a plain static site into out/ (used for Cloudflare Pages, which is free for commercial use).
const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  trailingSlash: false,
  ...(staticExport ? { output: "export" as const, images: { unoptimized: true } } : {}),
};

export default nextConfig;
