import type { NextConfig } from "next"

import { env } from "./env"

// The browser talks to /api on the same origin; Next forwards it to FastAPI.
const nextConfig: NextConfig = {
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${env.API_URL}/api/:path*` }]
  },
}

export default nextConfig
