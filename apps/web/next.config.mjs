/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Lint is run separately in CI; don't block production builds on stylistic lint.
  eslint: { ignoreDuringBuilds: true },
  output: 'standalone',
  transpilePackages: ['@taxpilot/shared'],
  async rewrites() {
    // Proxy /api to the NestJS backend during local dev.
    return [{ source: '/api/:path*', destination: `${process.env.API_URL ?? 'http://localhost:4000'}/api/:path*` }];
  },
};
export default nextConfig;
