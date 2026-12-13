import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"

import { withVisitorHeaders } from "@/lib/visitorHeaders"
import { env } from "~/env"

// Runs before next.config.ts forwards /api to the backend, and tells the API who the visitor is.
export function proxy(request: NextRequest) {
  return NextResponse.next({ request: { headers: withVisitorHeaders(request.headers, env.API_PROXY_SECRET) } })
}

export const config = {
  matcher: "/api/:path*",
}
