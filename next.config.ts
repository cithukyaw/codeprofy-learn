import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["@prisma/client"],
  async rewrites() {
    const adminPath = process.env.ADMIN_ROUTE_PATH || 'admin';
    return [
      {
        source: `/${adminPath}/:path*`,
        destination: '/admin/:path*',
      },
    ];
  },
};

export default nextConfig;
