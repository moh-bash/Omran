import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  trailingSlash: false,
  reactStrictMode: true,
  allowedDevOrigins: [
    'ais-dev-ztds2aaeaoadnhpw2mqgwl-1047434755466.europe-west2.run.app',
    'ais-pre-ztds2aaeaoadnhpw2mqgwl-1047434755466.europe-west2.run.app',
    'localhost',
    '127.0.0.1',
  ],
};

export default nextConfig;
