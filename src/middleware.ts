import { NextResponse, type NextRequest } from "next/server"

const ACTIVE_ORGANIZATION_COOKIE = "barber_active_org"

export const middleware = (request: NextRequest) => {
  const match = request.nextUrl.pathname.match(/^\/painel\/([^/]+)/)

  if (match?.[1]) {
    request.cookies.set(
      ACTIVE_ORGANIZATION_COOKIE,
      decodeURIComponent(match[1]),
    )
  }

  const response = NextResponse.next({ request })

  if (match?.[1]) {
    response.cookies.set(
      ACTIVE_ORGANIZATION_COOKIE,
      decodeURIComponent(match[1]),
      {
        path: "/",
        sameSite: "lax",
        httpOnly: true,
        maxAge: 60 * 60 * 24 * 30,
      },
    )
  }

  return response
}

export const config = {
  matcher: ["/painel/:path*"],
}
