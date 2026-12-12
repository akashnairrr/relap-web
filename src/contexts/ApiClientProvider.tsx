"use client"

import { createContext, useContext, useState } from "react"

import { type ApiClient, createApiClient } from "@/lib/apiClient"

const ApiClientContext = createContext<ApiClient | null>(null)

export function ApiClientProvider({ children, client }: { children: React.ReactNode; client?: ApiClient }) {
  const [value] = useState(() => client ?? createApiClient())
  return <ApiClientContext.Provider value={value}>{children}</ApiClientContext.Provider>
}

export function useApiClient(): ApiClient {
  const client = useContext(ApiClientContext)
  if (!client) throw new Error("useApiClient must be used inside ApiClientProvider")
  return client
}
