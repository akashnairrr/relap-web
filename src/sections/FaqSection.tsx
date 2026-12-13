import Link from "next/link"

import { InfoPage, InfoSection } from "@/components/info/InfoPage"
import { FORWARD } from "@/components/motion/PageTransition"

import { FAQ } from "@/utils/faq"

/** Questions about how ReLap works, each with its own heading so a screen reader can jump between them. */
export function FaqSection() {
  return (
    <InfoPage
      barTitle="FAQ"
      heading="Questions and answers"
      intro={<p className="muted">How ReLap works, where its numbers come from and what it can&apos;t tell you.</p>}
    >
      <nav aria-label="Questions" className="info-toc panel">
        <ul>
          {FAQ.map((item) => (
            <li key={item.id}>
              <a href={`#${item.id}`}>{item.question}</a>
            </li>
          ))}
        </ul>
      </nav>

      {FAQ.map((item) => (
        <InfoSection key={item.id} id={item.id} title={item.question}>
          {item.answer.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </InfoSection>
      ))}

      <p className="muted info-foot">
        More in the{" "}
        <Link href="/privacy" transitionTypes={FORWARD}>
          privacy policy
        </Link>{" "}
        and the{" "}
        <Link href="/terms" transitionTypes={FORWARD}>
          terms
        </Link>
        .
      </p>
    </InfoPage>
  )
}
