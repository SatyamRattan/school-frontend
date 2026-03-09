import { NextRequest, NextResponse } from "next/server"

const PROTECTED_PATHS = ["/dashboard"]

export default async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl
    const token = request.cookies.get("access_token")?.value

    const isProtected = PROTECTED_PATHS.some((path) =>
        pathname.startsWith(path)
    )

    if (isProtected && !token) {
        const loginUrl = new URL("/login", request.url)
        return NextResponse.redirect(loginUrl)
    }

    return NextResponse.next()
}

export const config = {
    matcher: ["/dashboard/:path*"],
}
