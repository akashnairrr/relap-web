import type { NextConfig } from "next"

import { env } from "./env"

// The browser talks to /api on the same origin; Next forwards it to FastAPI.
// API_URL is the API's origin; a trailing slash or /api pasted on the end would double the path.
const apiOrigin = env.API_URL.replace(/\/+$/, "").replace(/\/api$/, "")

const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiOrigin}/api/:path*` }]
  },
}

export default nextConfig
