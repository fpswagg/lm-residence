import { NextResponse, type NextRequest } from "next/server"

/**
 * French lives at /, English at /en. Internally every French page is /fr/…, so
 * / and /logements are served from /fr and /fr/logements.
 * The dashboard gets its own header: which page is open (to come back after a token refresh).
 */
export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl
  if (pathname === "/dashboard" || pathname.startsWith("/dashboard/")) {
    const headers = new Headers(request.headers)
    headers.set("x-pathname", pathname + search)
    return NextResponse.next({ request: { headers } })
  }
  if (pathname === "/en" || pathname.startsWith("/en/")) return NextResponse.next()
  // Already internal (/fr/… itself is redirected to /… in next.config.mjs).
  if (pathname === "/fr" || pathname.startsWith("/fr/")) return NextResponse.next()
  const url = request.nextUrl.clone()
  url.pathname = `/fr${pathname === "/" ? "" : pathname}`
  // Marks the internal hop, so the /fr → / redirect (next.config.mjs) leaves it alone.
  const headers = new Headers(request.headers)
  headers.set("x-lm-lang", "fr")
  return NextResponse.rewrite(url, { request: { headers } })
}

export const config = {
  matcher: ["/((?!api|auth|_next|_vercel|images|img|og|.*\\..*).*)"],
}
