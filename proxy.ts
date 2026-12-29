import { NextResponse, type NextRequest } from "next/server";
import { shouldCanonicalRedirect, siteHost } from "@/lib/site";

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";
  if (!shouldCanonicalRedirect(host)) return NextResponse.next();

  const url = request.nextUrl.clone();
  url.protocol = "https:";
  url.port = "";
  url.hostname = siteHost();
  return NextResponse.redirect(url, 308);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg).*)"],
};
