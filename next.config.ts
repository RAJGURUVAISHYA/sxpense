import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["fra.cloud.appwrite.io"],
  },
  experimental: {
    serverActions: {
      allowedOrigins: ["localhost:3000"],
    },
  },
};

export default nextConfig;
