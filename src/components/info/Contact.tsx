import { CONTACT_EMAIL } from "@/lib/site"

/** The contact address as a mail link, or as plain text while it's still a placeholder. */
export function Contact() {
  return CONTACT_EMAIL.includes("@") ? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> : <>{CONTACT_EMAIL}</>
}
