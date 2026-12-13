import Link from "next/link"

import { Contact } from "@/components/info/Contact"
import { InfoPage, InfoSection } from "@/components/info/InfoPage"
import { FORWARD } from "@/components/motion/PageTransition"
import { LEGAL_UPDATED, OPERATOR_NAME } from "@/lib/site"

/** The terms of using ReLap: an unofficial fan project, estimates not facts, no warranty. */
export function TermsSection() {
  return (
    <InfoPage
      barTitle="Terms"
      heading="Terms and disclaimer"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          ReLap is free to use. By using it you agree to these short terms. If you don&apos;t agree, please don&apos;t
          use the site.
        </p>
      }
    >
      <InfoSection id="fan-project" title="An unofficial fan project">
        <p>
          ReLap is an unofficial fan project run by {OPERATOR_NAME}. It isn&apos;t associated with, endorsed by or
          connected to Formula 1, the Formula One group of companies, the FIA, or any team or driver. F1, FORMULA ONE,
          FORMULA 1, FIA FORMULA ONE WORLD CHAMPIONSHIP, GRAND PRIX and related marks are trademarks of Formula One
          Licensing B.V. Team and driver names are used only to say which race and car a result is about.
        </p>
      </InfoSection>

      <InfoSection id="data" title="Where the data comes from">
        <p>
          Race data comes through FastF1, an open-source library for public timing data. ReLap doesn&apos;t control that
          data and can&apos;t promise it&apos;s complete or correct. Some laps, tyres or stops may be missing or wrong,
          and races before 2018 aren&apos;t covered.
        </p>
      </InfoSection>

      <InfoSection id="estimates" title="Results are estimates">
        <p>
          A ReLap result is what a simple model estimates might have happened, not a fact and not a prediction. It
          leaves out much of what decides a real race. Use it for fun and curiosity, not for betting, fantasy league
          stakes or any decision where money or anything else important depends on it. The{" "}
          <Link href="/faq" transitionTypes={FORWARD}>
            FAQ
          </Link>{" "}
          explains how the model works and where it falls short.
        </p>
      </InfoSection>

      <InfoSection id="use" title="Using the site fairly">
        <p>
          Please don&apos;t overload the site or its API, scrape it in bulk, try to get around its rate limits, or try
          to break or get into any part of it you aren&apos;t meant to reach. ReLap may block traffic that does.
        </p>
      </InfoSection>

      <InfoSection id="warranty" title="No warranty">
        <p>
          ReLap is provided as it is, without any warranty. It may change, slow down, show errors or go offline at any
          time, and saved what-ifs in your browser may stop working after an update. As far as the law allows, ReLap and
          the person who runs it aren&apos;t liable for any loss that comes from using the site or relying on its
          results. Nothing here limits rights you have that the law doesn&apos;t allow to be limited.
        </p>
      </InfoSection>

      <InfoSection id="privacy" title="Privacy">
        <p>
          The{" "}
          <Link href="/privacy" transitionTypes={FORWARD}>
            privacy policy
          </Link>{" "}
          explains what data passes through the site and why.
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Changes and contact">
        <p>
          These terms may change as ReLap grows, and the date at the top will change with them. Questions go to{" "}
          <Contact />.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
