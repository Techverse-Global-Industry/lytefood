type Header = { key: string; value: string };

/**
 * What the site may load. Pages built in advance carry small inline start-up scripts, and the 3D
 * models are unpacked by WebAssembly into blob and data addresses, hence those three allowances.
 */
export const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  "connect-src 'self' data: blob:",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** The standard security headers, sent by the host with every page and file. */
export function securityHeaders(options: { demo: boolean; production: boolean }): Header[] {
  return [
    // Development reloads code with eval, which the policy forbids.
    ...(options.production
      ? [{ key: "Content-Security-Policy", value: CONTENT_SECURITY_POLICY }]
      : []),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=()" },
    { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
    ...(options.demo ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] : []),
  ];
}

/** The staff board stays out of search engines, demo or not. */
export const STAFF_HEADERS: Header[] = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];
