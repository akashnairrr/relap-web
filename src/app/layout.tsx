import "./globals.css"

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter"
import type { Metadata, Viewport } from "next"
import { Barlow, Barlow_Condensed } from "next/font/google"

import { VersionChip } from "@/components/brand/VersionChip"
import { Providers } from "@/contexts/Providers"

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" })
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" })

export const metadata: Metadata = {
  title: "ReLap",
  description: "Pick a past race, change one call, and see how it would have played out.",
}

export const viewport: Viewport = {
  themeColor: "#0e1116",
  colorScheme: "dark",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable}`}>
      <body>
        {/* Material UI's styles go in their own CSS layer, below globals.css, so the hand-written look wins. */}
        <AppRouterCacheProvider options={{ key: "mui", enableCssLayer: true }}>
          <Providers>
            <main>{children}</main>
            <footer className="site-footer">
              <p>
                ReLap is an unofficial fan project and is not associated with the Formula 1 companies. Race data via
                FastF1.
              </p>
              <VersionChip />
            </footer>
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
