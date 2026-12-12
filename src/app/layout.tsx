import "./globals.css"

import type { Metadata } from "next"
import Link from "next/link"

import { Providers } from "@/contexts/Providers"

export const metadata: Metadata = {
  title: "ReLap",
  description: "Re-run a past race with a different tyre strategy.",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="top">
          <div className="inner">
            <Link href="/" className="brand">
              Re<span>Lap</span>
            </Link>
            <span className="tag">Change one call, re-run the race</span>
          </div>
        </header>
        <Providers>
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  )
}
