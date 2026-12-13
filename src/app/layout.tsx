import "./globals.css"

import { AppRouterCacheProvider } from "@mui/material-nextjs/v16-appRouter"
import type { Metadata, Viewport } from "next"
import { Barlow, Barlow_Condensed } from "next/font/google"
import Link from "next/link"

import { VersionChip } from "@/components/brand/VersionChip"
import { FORWARD } from "@/components/motion/PageTransition"
import { Providers } from "@/contexts/Providers"
import { baseOpenGraph, baseTwitter, INFO_PAGES, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site"

const body = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-body" })
const display = Barlow_Condensed({ subsets: ["latin"], weight: ["600", "700"], variable: "--font-display" })

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  openGraph: { ...baseOpenGraph, title: SITE_TITLE, description: SITE_DESCRIPTION, url: "/" },
  twitter: { ...baseTwitter, title: SITE_TITLE, description: SITE_DESCRIPTION },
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
              <nav aria-label="Site information" className="footer-links">
                <ul>
                  {INFO_PAGES.map((page) => (
                    <li key={page.href}>
                      <Link href={page.href} transitionTypes={FORWARD}>
                        {page.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
              <VersionChip />
            </footer>
          </Providers>
        </AppRouterCacheProvider>
      </body>
    </html>
  )
}
