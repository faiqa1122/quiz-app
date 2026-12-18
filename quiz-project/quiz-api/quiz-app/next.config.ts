import type { NextConfig } from "next";

// NestJS backend ka address (sirf server ke andar istemal hota hai)
const API_URL = process.env.API_URL ?? "http://127.0.0.1:4000";

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  // Browser sirf /api/... bolta hai, Next.js usay chupke se NestJS ko bhej deta hai.
  // Is tarah cookie aur CORS ke masle nahi aate.
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
};

export default nextConfig;
