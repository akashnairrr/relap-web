import type { Metadata, MetadataRoute } from "next"

import type { RaceSummary } from "@/types/relap"

// The one address search engines should index. www.relap.site redirects here (next.config.ts).
export const SITE_URL = "https://relap.site"
export const SITE_NAME = "ReLap"
export const SITE_TITLE = "ReLap: race strategy what-if simulator"
export const SITE_DESCRIPTION =
  "ReLap lets you pick a past Grand Prix, change one pit stop or tyre call, and see how the race would have " +
  "played out. An unofficial fan project covering races from 2018 on."

// The share picture from app/opengraph-image.tsx. Named here too because a page that sets its own openGraph or
// twitter fields replaces the parent's whole, picture included.
const shareImage = {
  url: "/opengraph-image",
  width: 1200,
  height: 630,
  alt: "ReLap: change one call, see the race again",
}

/** Open Graph fields every page shares. A page that sets openGraph spreads these in. */
export const baseOpenGraph = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_GB",
  images: [shareImage],
} satisfies Metadata["openGraph"]

/** Twitter card fields every page shares. A page that sets twitter spreads these in. */
export const baseTwitter = { card: "summary_large_image", images: [shareImage] } satisfies Metadata["twitter"]

// Who runs the site and how to reach them, shown on the privacy and terms pages. Fill these in before merging:
// EU privacy law expects a privacy policy to name the person responsible and give a way to contact them.
export const OPERATOR_NAME = "[your name]"
export const CONTACT_EMAIL = "[contact email]"
/** When the privacy policy and terms last changed. Update it with every change to either page. */
export const LEGAL_UPDATED = "2026-12-13"

/** The site-information pages, in the order the footer lists them. */
export const INFO_PAGES = [
  { href: "/faq", label: "FAQ" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
] as const

export const racePath = (season: number, round: number) => `/race/${season}/${round}`

/** "Abu Dhabi Grand Prix 2021 what-if" for a race page's title. */
export const raceTitle = (race: Pick<RaceSummary, "event_name" | "season">) =>
  `${race.event_name} ${race.season} what-if`

/** "Change the pit calls of the 2021 Abu Dhabi Grand Prix and see how it would have finished." */
export const raceDescription = (race: Pick<RaceSummary, "event_name" | "season">) =>
  `Change the pit stops and tyres of the ${race.season} ${race.event_name} and see how it would have finished, ` +
  "lap by lap. An unofficial fan project."

/** The pages to list in sitemap.xml: home, the changelog, the FAQ, privacy and terms, and every race that's ready to open. */
export function sitemapEntries(races: RaceSummary[]): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "weekly", priority: 1 },
    { url: `${SITE_URL}/changelog`, changeFrequency: "monthly", priority: 0.3 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    ...races
      .filter((r) => r.status === "ready")
      .map((r) => ({
        url: `${SITE_URL}${racePath(r.season, r.round)}`,
        changeFrequency: "monthly" as const,
        priority: 0.6,
      })),
  ]
}

/** Structured data for the home page, so search engines know the site's name is ReLap. */
export function homeJsonLd() {
  return [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: SITE_NAME,
      alternateName: ["Relap", "ReLap strategy simulator"],
      url: `${SITE_URL}/`,
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: SITE_NAME,
      url: `${SITE_URL}/`,
      description: SITE_DESCRIPTION,
      applicationCategory: "SportsApplication",
      operatingSystem: "Any",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "EUR" },
    },
  ]
}

/** Structured data for the FAQ page, so search engines can show the questions and answers. */
export function faqJsonLd(items: { question: string; answer: string[] }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer.join(" ") },
    })),
  }
}

/** JSON for a <script type="application/ld+json">, with "<" escaped so text can't close the tag. */
export const jsonLdScript = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c")
