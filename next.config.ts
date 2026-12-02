import type { NextConfig } from "next";
import bundleAnalyzer from "@next/bundle-analyzer";
import createNextIntlPlugin from "next-intl/plugin";
import { buildSecurityHeaders } from "./src/lib/security/headers";
import { env } from "./src/shared/config/env";
import { parseAdminLoginPath } from "./src/shared/config/admin-login-path";

// Fails the build when the secret admin sign-in path is missing (production) or malformed.
parseAdminLoginPath(process.env.ADMIN_LOGIN_PATH, process.env.NODE_ENV);

// The API entry stays while legacy avatar URLs point at the API's /images.
const imagePatterns = [...new Set([env.API_URL, env.MEDIA_URL])].map(
  (value) => {
    const url = new URL(value);
    return {
      protocol:
        url.protocol === "https:" ? ("https" as const) : ("http" as const),
      hostname: url.hostname,
      port: url.port,
      pathname: "/images/**",
    };
  }
);

const nextConfig: NextConfig = {
  poweredByHeader: false,
  experimental: {
    authInterrupts: true,
    optimizePackageImports: ["lucide-react"],
    // Removes the render-blocking CSS requests; kept only because PSI on the preview improved (SEO-4).
    inlineCss: true,
  },
  images: {
    // AVIF first (smaller), WebP fallback; the default is WebP only.
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      ...imagePatterns,
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "/**",
      },
    ],
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: buildSecurityHeaders({
          apiUrl: env.API_URL,
          isProduction: process.env.NODE_ENV === "production",
        }),
      },
    ];
  },
};

const withNextIntl = createNextIntlPlugin();
const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
  // Reports are written to .next/analyze/; do not open browser tabs on every build.
  openAnalyzer: false,
});

export default withBundleAnalyzer(withNextIntl(nextConfig));
