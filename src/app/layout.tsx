import "./globals.css"

import type { Metadata, Viewport } from "next"
import { Barlow, Barlow_Condensed } from "next/font/google"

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
        <Providers>
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  )
}
