import type { NextConfig } from "next";

// Sample media on the block examples page is served from this site's own /public/img.
function sitePatterns() {
  const raw = process.env.NEXT_PUBLIC_SITE_URL;
  if (!raw) return [];
  try {
    const u = new URL(raw);
    return [{ protocol: u.protocol.replace(':', '') as 'http' | 'https', hostname: u.hostname, port: u.port, pathname: '/img/**' }];
  } catch {
    return [];
  }
}

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: process.env.NEXT_PUBLIC_STRAPI_HOST || 'placeholder-host', // e.g. 'my-project.strapi.app'
        port: '', 
        pathname: '/uploads/**',
      },
      {
        protocol: 'http',
        hostname: 'localhost',
        port: '1338',
        pathname: '/uploads/**',
      },
      ...sitePatterns(),
    ],
  },
};

export default nextConfig;