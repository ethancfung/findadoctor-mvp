import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;

  if (!username || !password) {
    return new NextResponse("Admin credentials are not configured.", { status: 503 });
  }

  const header = request.headers.get("authorization");
  const encoded = header?.startsWith("Basic ") ? header.slice("Basic ".length) : "";
  const decoded = encoded ? atob(encoded) : "";

  if (decoded !== `${username}:${password}`) {
    return new NextResponse("Authentication required.", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="FindADoctor admin"' }
    });
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"]
};
