import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

// Typed environment. Import `env` from "~/env"; never read process.env directly.
export const env = createEnv({
  server: {
    // Where Next forwards /api/* (the FastAPI backend)
    API_URL: z.url().default("http://localhost:8000"),
    // Shared with the API (its PROXY_SECRET), so it trusts the visitor address this site sends. Unset locally.
    API_PROXY_SECRET: z.string().min(32).optional(),
  },
  client: {},
  shared: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },
  runtimeEnv: {
    API_URL: process.env.API_URL,
    API_PROXY_SECRET: process.env.API_PROXY_SECRET,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
})
