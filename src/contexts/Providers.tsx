"use client"

import { ThemeProvider } from "@mui/material/styles"
import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { useSavedStore } from "@/stores/savedStore"
import { theme } from "@/theme/theme"
import { retryDelay, shouldRetry } from "@/utils/errors"

import { ApiClientProvider } from "./ApiClientProvider"

export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          // Errors that clear up by themselves (a sleeping server, a busy moment) get quiet retries while the
          // skeleton shows; a broken plan or a missing race is shown at once.
          queries: { staleTime: 60_000, retry: shouldRetry, retryDelay, refetchOnWindowFocus: false },
        },
      })
  )
  useEffect(() => {
    void useSavedStore.persist.rehydrate()
  }, [])
  return (
    <ThemeProvider theme={theme}>
      <QueryClientProvider client={queryClient}>
        <ApiClientProvider>{children}</ApiClientProvider>
      </QueryClientProvider>
    </ThemeProvider>
  )
}
