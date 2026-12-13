import type { MetadataRoute } from "next"

import { allRaces } from "@/lib/serverApi"
import { sitemapEntries } from "@/lib/site"

// Rebuilt once a day, so newly loaded races show up without a deploy.
export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return sitemapEntries(await allRaces())
}
