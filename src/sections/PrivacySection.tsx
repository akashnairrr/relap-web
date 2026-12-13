import Link from "next/link"

import { Contact } from "@/components/info/Contact"
import { InfoPage, InfoSection } from "@/components/info/InfoPage"
import { FORWARD } from "@/components/motion/PageTransition"
import { LEGAL_UPDATED, OPERATOR_NAME } from "@/lib/site"

/**
 * What ReLap collects and why. Keep it true to the code: if the site adds analytics, cookies or anything that
 * stores visitor data, this page and LEGAL_UPDATED change in the same pull request.
 */
export function PrivacySection() {
  return (
    <InfoPage
      barTitle="Privacy"
      heading="Privacy policy"
      updated={LEGAL_UPDATED}
      intro={
        <p>
          ReLap has no accounts, no cookies, no analytics and no ads. This page explains the little data that does pass
          through it when you use the site, and what you can do about it.
        </p>
      }
    >
      <InfoSection id="who" title="Who runs ReLap">
        <p>
          ReLap is a hobby project run by {OPERATOR_NAME}, who is responsible for the personal data described here (the
          &ldquo;controller&rdquo; under the EU General Data Protection Regulation, GDPR). You can reach them at{" "}
          <Contact />.
        </p>
      </InfoSection>

      <InfoSection id="collected" title="What is collected">
        <ul>
          <li>
            <strong>Server logs at the site&apos;s host.</strong> The site runs on Vercel. Like any web host, Vercel
            receives your IP address, the address of the page you ask for, the time, and your browser&apos;s user agent
            with every request, and keeps them in its request logs for a short time to run and protect its service.
          </li>
          <li>
            <strong>Your IP address, for rate limiting.</strong> When you run a what-if, the site passes your IP address
            to ReLap&apos;s API (hosted on Render) so it can limit how many simulations one visitor runs in a minute.
            The API keeps it only in its working memory to count the last minute of requests. It never writes it to a
            log, a file or the database, and it&apos;s gone when the API restarts, which happens whenever the free
            server goes to sleep.
          </li>
          <li>
            <strong>Your what-if requests.</strong> The race, the driver and the strategy you try are sent to the API to
            be simulated. They aren&apos;t stored, and the API&apos;s own logs record which address was called but not
            your IP address.
          </li>
          <li>
            <strong>Saved what-ifs, in your browser only.</strong> When you save a what-if, it&apos;s kept in your
            browser&apos;s local storage on this device. It&apos;s never sent to ReLap, and you can remove it by
            deleting it on its race page or clearing this site&apos;s data in your browser.
          </li>
        </ul>
        <p>
          The database (hosted on Neon) holds only race data loaded from public timing data, nothing about visitors. The
          fonts are served from this site, so your browser doesn&apos;t contact Google or any other third party when you
          visit.
        </p>
      </InfoSection>

      <InfoSection id="why" title="Why, and on what legal basis">
        <p>
          The logs and the rate limit exist to keep ReLap running, secure and fair for everyone, for example so one
          visitor or bot can&apos;t use up the server. Under the GDPR, the legal basis is legitimate interests (Article
          6(1)(f)). ReLap doesn&apos;t use this data for anything else, doesn&apos;t sell or share it, and doesn&apos;t
          try to work out who you are.
        </p>
      </InfoSection>

      <InfoSection id="providers" title="Who processes it">
        <ul>
          <li>
            <strong>Vercel Inc.</strong> hosts the website.
          </li>
          <li>
            <strong>Render Services, Inc.</strong> hosts the API, on servers in Frankfurt, Germany.
          </li>
          <li>
            <strong>Neon</strong> hosts the race database, which holds no visitor data.
          </li>
        </ul>
        <p>
          Vercel and Render are based in the United States, so request data may be processed there. They protect it
          under their own data processing terms, which use safeguards recognised under the GDPR, such as the EU Standard
          Contractual Clauses. Their privacy policies explain how long they keep logs.
        </p>
      </InfoSection>

      <InfoSection id="rights" title="Your rights">
        <p>
          Under the GDPR you can ask to see, correct or delete personal data about you, ask for its use to be limited,
          and object to it being used. Write to <Contact /> to do any of these. ReLap itself stores nothing that
          identifies you, so in most cases there will be nothing to hand over or delete beyond the hosts&apos;
          short-lived logs.
        </p>
        <p>
          You can also complain to a data protection authority, such as the one where you live. In Spain that&apos;s the
          Agencia Española de Protección de Datos (AEPD).
        </p>
      </InfoSection>

      <InfoSection id="changes" title="Changes to this policy">
        <p>
          If ReLap starts collecting anything new, such as visit statistics, this page will say so before it starts, and
          the date at the top will change. The{" "}
          <Link href="/terms" transitionTypes={FORWARD}>
            terms
          </Link>{" "}
          cover using the site itself.
        </p>
      </InfoSection>
    </InfoPage>
  )
}
