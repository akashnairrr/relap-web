import type { Metadata } from "next"

import { homeJsonLd, jsonLdScript } from "@/lib/site"
import { HomeSection } from "@/sections/HomeSection"

export const metadata: Metadata = {
  alternates: { canonical: "/" },
}

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(homeJsonLd()) }} />
      <HomeSection />
    </>
  )
}
