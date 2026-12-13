import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

// Typed environment. Import `env` from "~/env"; never read process.env directly.
export const env = createEnv({
  server: {
    // Where Next forwards /api/* (the FastAPI backend)
    API_URL: z.url().default("http://localhost:8000"),
  },
  client: {},
  shared: {
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  },
  runtimeEnv: {
    API_URL: process.env.API_URL,
    NODE_ENV: process.env.NODE_ENV,
  },
  emptyStringAsUndefined: true,
})
