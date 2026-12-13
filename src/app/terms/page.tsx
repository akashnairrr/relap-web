import type { Metadata } from "next"

import { baseOpenGraph, baseTwitter } from "@/lib/site"
import { TermsSection } from "@/sections/TermsSection"

const title = "Terms and disclaimer"
const description =
  "ReLap is an unofficial fan project. Race data via FastF1, results are estimates, and the site comes without " +
  "a warranty."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/terms" },
  openGraph: { ...baseOpenGraph, title: `${title} · ReLap`, description, url: "/terms" },
  twitter: { ...baseTwitter, title: `${title} · ReLap`, description },
}

export const dynamic = "force-static"

export default function TermsPage() {
  return <TermsSection />
}
