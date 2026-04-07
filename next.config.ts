import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  turbopack: {
    // Force the workspace root to this Pulse app so Tailwind and node_modules
    // are resolved from here, not the parent `Recruiting` directory.
    root: __dirname,
  },
};

export default nextConfig;
