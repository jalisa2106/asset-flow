import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  basePath: "/asset-flow",
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
