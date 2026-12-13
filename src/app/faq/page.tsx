import type { Metadata } from "next"

import { baseOpenGraph, baseTwitter, faqJsonLd, jsonLdScript } from "@/lib/site"
import { FaqSection } from "@/sections/FaqSection"
import { FAQ } from "@/utils/faq"

const title = "FAQ"
const description =
  "How the ReLap strategy simulator works: tyre wear and the tyre cliff, safety cars, rivals reacting, accuracy, " +
  "and why races start from 2018."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/faq" },
  openGraph: { ...baseOpenGraph, title: `${title} · ReLap`, description, url: "/faq" },
  twitter: { ...baseTwitter, title: `${title} · ReLap`, description },
}

export const dynamic = "force-static"

export default function FaqPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(faqJsonLd(FAQ)) }} />
      <FaqSection />
    </>
  )
}
