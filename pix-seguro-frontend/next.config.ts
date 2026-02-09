import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',

  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  images: {
    domains: ['localhost'],
    unoptimized: true, // For Docker compatibility
  },
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL,
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
  },
  async rewrites() {
    const isDocker = process.env.DOCKER_ENV === 'true';
    const baseUrl = isDocker
      ? 'http://host.docker.internal'
      : 'http://localhost';

    return [
      {
        source: '/api/pix/:path*',
        destination: `${baseUrl}:8081/:path*`, // Transaction Service
      },
      {
        source: '/api/reputation/:path*',
        destination: `${baseUrl}:8082/:path*`, // Reputation Service
      },
      {
        source: '/api/reports/:path*',
        destination: `${baseUrl}:8083/:path*`, // Report Service
      },
      {
        source: '/api/simulator/:path*',
        destination: `${baseUrl}:8084/:path*`, // Simulator Service
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/api/:path*',
        headers: [
          { key: 'Access-Control-Allow-Origin', value: '*' },
          {
            key: 'Access-Control-Allow-Methods',
            value: 'GET, POST, PUT, DELETE, OPTIONS',
          },
          {
            key: 'Access-Control-Allow-Headers',
            value: 'Content-Type, Authorization',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
