import type { Metadata } from "next"

import { baseOpenGraph, baseTwitter } from "@/lib/site"
import { PrivacySection } from "@/sections/PrivacySection"

const title = "Privacy policy"
const description = "What data passes through ReLap, why, who processes it and your rights under the GDPR."

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/privacy" },
  openGraph: { ...baseOpenGraph, title: `${title} · ReLap`, description, url: "/privacy" },
  twitter: { ...baseTwitter, title: `${title} · ReLap`, description },
}

export const dynamic = "force-static"

export default function PrivacyPage() {
  return <PrivacySection />
}
