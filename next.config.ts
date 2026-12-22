import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  agentRules: false,
  experimental: {
    optimizePackageImports: ["lucide-react"],
    agentUpgrade: false,
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [65, 70, 75, 80, 90],
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    localPatterns: [
      { pathname: "/logos/**" },
      { pathname: "/photos/**" },
      { pathname: "/sorting/**" },
      { pathname: "/videos/**" },
      { pathname: "/hero.jpg" },
      { pathname: "/og.jpg" },
      { pathname: "/photos/members/**", search: "?v=20261222" },
    ],
    // Local company logos include a few SVGs in public/logos/companies/
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/:path(.*)\\.(ico|png|jpg|jpeg|webp|avif|svg|gif|mp4|webm)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/photos/members/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
