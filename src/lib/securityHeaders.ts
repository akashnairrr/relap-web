// Security headers for every page, set in next.config.ts.
// No nonces: the pages stay static. Inline scripts and styles stay allowed (Next's bootstrap and Material UI's
// Emotion styles need them), so the policy's job is to block scripts, frames and form posts from other sites.

type Header = { key: string; value: string }

export function contentSecurityPolicy(isDev: boolean): string {
  return [
    "default-src 'self'",
    // Dev only: React's dev tools need eval
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    // next/font serves the Google fonts from this site
    "font-src 'self'",
    // The browser only calls /api on this site; Next forwards it to the backend
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(isDev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ")
}

export function securityHeaders(isDev: boolean): Header[] {
  return [
    { key: "Content-Security-Policy", value: contentSecurityPolicy(isDev) },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
    { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ]
}
