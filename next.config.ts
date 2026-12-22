import type { NextConfig } from "next";

/**
 * Security headers sent with every response.
 * - HSTS: browsers always use HTTPS (only takes effect when served over https).
 * - X-Frame-Options / frame-ancestors: the site cannot be embedded by other sites (clickjacking).
 * - nosniff: browsers must respect declared content types.
 * - Permissions-Policy: the microphone is allowed for this site only (voice assistant);
 *   camera / location are not used.
 */
const securityHeaders = [
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), geolocation=(), microphone=(self)" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    // Allow our own bundled SVG placeholders to be served via next/image.
    // Safe here: these are first-party static files, not user uploads.
    dangerouslyAllowSVG: true,
    contentDispositionType: "inline",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // All public-site photos are local (/public/images); no external image hosts.
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
