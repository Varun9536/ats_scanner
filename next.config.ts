import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },
  // Keep these packages server-side only, never bundled for Edge/browser
  serverExternalPackages: ["mongoose", "bcryptjs", "pdf-parse", "mammoth"],
};

export default nextConfig;
