import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from "next-auth/jwt";
 
// This function can be marked `async` if using `await` inside
export async function proxy(request: NextRequest) {
    const token = await getToken({ req: request });
    const { pathname } = request.nextUrl;

    const isAuthPath =
        pathname.startsWith("/sign-in") ||
        pathname.startsWith("/sign-up") ||
        pathname.startsWith("/verify");

    const isProtectedPath =
        pathname.startsWith("/dashboard") ||
        pathname.startsWith("/contact");

    if (token && isAuthPath) {
        return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    if (!token && isProtectedPath) {
        return NextResponse.redirect(new URL("/sign-in", request.url));
    }

    return NextResponse.next();
}
 
// Alternatively, you can use a default export:
// export default function proxy(request: NextRequest) { ... }
 
export const config = {
  matcher: [
        "/", 
        "/dashboard/:path*", 
        "/verify/:path*", 
        "/contact",
        "/sign-in",
        "/sign-up"
    ]
}
