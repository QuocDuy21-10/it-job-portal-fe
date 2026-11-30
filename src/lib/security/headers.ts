// Imported by next.config.ts by relative path: do not use the "@/" alias here.
export type HeaderEntry = { key: string; value: string };

interface Options {
  apiUrl: string;
  isProduction: boolean;
}

interface CspOptions extends Options {
  nonce: string;
  mediaUrl: string;
  uploadOrigin?: string;
}

export function buildCsp({
  apiUrl,
  mediaUrl,
  uploadOrigin,
  isProduction,
  nonce,
}: CspOptions): string {
  const api = new URL(apiUrl);
  // The API origin stays for legacy /images URLs; a Set avoids listing it twice.
  const imageOrigins = [...new Set([api.origin, new URL(mediaUrl).origin])];
  const apiWs = `${api.protocol === "https:" ? "wss" : "ws"}://${api.host}`;

  const directives: Record<string, string[]> = {
    "default-src": ["'self'"],
    "script-src": [
      "'self'",
      `'nonce-${nonce}'`,
      "'strict-dynamic'",
      "'wasm-unsafe-eval'", // @react-pdf/renderer compiles yoga-layout from WebAssembly
      ...(isProduction ? [] : ["'unsafe-eval'"]),
      "https://accounts.google.com",
    ],
    "style-src": ["'self'", "'unsafe-inline'", "https://accounts.google.com"],
    "img-src": [
      "'self'",
      "data:",
      "blob:",
      ...imageOrigins,
      "https://lh3.googleusercontent.com",
    ],
    "connect-src": [
      "'self'",
      ...imageOrigins, // @react-pdf/renderer fetch()es the CV avatar
      apiWs,
      ...(uploadOrigin ? [uploadOrigin] : []),
      "https://accounts.google.com",
    ],
    "frame-src": ["https://accounts.google.com", "blob:"], // blob: = CV PDF preview iframe
    "font-src": ["'self'", "data:"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, sources]) => `${name} ${sources.join(" ")}`)
    .join("; ");
}

export function buildSecurityHeaders(options: Options): HeaderEntry[] {
  return [
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=()",
    },
    // Needed so the Google OAuth popup can talk back to the opener.
    { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
    ...(options.isProduction
      ? [{ key: "Strict-Transport-Security", value: "max-age=15552000" }]
      : []),
    // CSP is sent by src/middleware.ts: it needs a fresh nonce per request.
  ];
}
