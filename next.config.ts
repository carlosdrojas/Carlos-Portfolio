import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Some clients still cache the old permanent /lab → / redirect. Link directly to /room.
  async redirects() {
    return [{ source: '/lab', destination: '/room', permanent: false }];
  },
  // NFC business card: static page in public/card.html, served at /card
  async rewrites() {
    return [{ source: '/card', destination: '/card.html' }];
  },
};

export default nextConfig;
