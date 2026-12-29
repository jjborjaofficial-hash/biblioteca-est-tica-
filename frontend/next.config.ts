import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async rewrites() {
    const configured = process.env.BACKEND_URL;
    const backend = configured ? configured.replace(/\/$/, "") : "http://localhost:3001";
    return [{ source: "/api/:path*", destination: `${backend}/api/:path*` }];
  },
};
export default nextConfig;
