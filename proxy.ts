import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // 1. Proteção otimista do Portal da Cliente (/plano-de-lancamento)
  if (pathname.startsWith("/plano-de-lancamento")) {
    const hasClientSession = Boolean(request.cookies.get(CLIENT_SESSION_COOKIE)?.value);
    const isLoginRoute = pathname === "/plano-de-lancamento/login";

    if (!hasClientSession && !isLoginRoute) {
      const loginUrl = request.nextUrl.clone();
      loginUrl.pathname = "/plano-de-lancamento/login";
      return NextResponse.redirect(loginUrl);
    }

    return NextResponse.next();
  }

  // 2. Refresh de sessão Supabase Auth para área interna /admin
  if (pathname.startsWith("/admin")) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key =
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ??
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      return NextResponse.next();
    }

    let response = NextResponse.next({ request });

    const supabase = createServerClient(url, key, {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            response.cookies.set(name, value, options)
          );
        },
      },
    });

    await supabase.auth.getUser();
    return response;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/plano-de-lancamento/:path*", "/admin/:path*"],
};
