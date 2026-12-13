"use client"

import CssBaseline from "@mui/material/CssBaseline"
import { ThemeProvider } from "@mui/material/styles"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { useSavedStore } from "@/stores/savedStore"
import { theme } from "@/theme/theme"

import { ApiClientProvider } from "./ApiClientProvider"

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: false } } })
  )
  useEffect(() => {
    void useSavedStore.persist.rehydrate()
  }, [])
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline enableColorScheme />
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider>{children}</ApiClientProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
