import { NextResponse } from "next/server";
import { auth } from "@/auth";

export default auth((request) => {
  const { nextUrl, auth: session } = request;
  const isLoginRoute = nextUrl.pathname.startsWith("/admin/login");
  const isAuthenticated = Boolean(session);

  if (!isAuthenticated && !isLoginRoute) {
    const url = nextUrl.clone();
    url.pathname = "/admin/login";
    url.searchParams.set("redirect", `${nextUrl.pathname}${nextUrl.search}`);
    return NextResponse.redirect(url);
  }

  if (isAuthenticated && isLoginRoute) {
    const url = nextUrl.clone();
    url.pathname = "/admin";
    url.searchParams.delete("redirect");
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/admin/:path*"],
};
