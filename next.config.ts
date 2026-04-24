import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,

  devIndicators: {
    position: 'bottom-right',
  },

  serverExternalPackages: [],
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
