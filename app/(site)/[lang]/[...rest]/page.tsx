import { notFound } from "next/navigation"

/** Any unknown address inside the site: the site's own "page not found". */
export default function Rest() {
  notFound()
}
