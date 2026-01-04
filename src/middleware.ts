export { default } from "next-auth/middleware"

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - login
         * - register
         * - api (API routes)
         * - static (static files)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         */
        "/((?!login|register|api|static|_next/static|_next/image|favicon.ico).*)",
    ]
}
