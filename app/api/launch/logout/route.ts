import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CLIENT_SESSION_COOKIE)?.value;

    if (token) {
      const supabase = await createSupabaseServerClient();
      await supabase.rpc("auren_launch_logout", { p_token: token });
    }
  } catch (err) {
    console.error("[POST /api/launch/logout] Error:", err);
  }

  const isHttps =
    request.headers.get("x-forwarded-proto")?.includes("https") ||
    new URL(request.url).protocol === "https:";

  const response = NextResponse.json({ ok: true });
  response.cookies.set(CLIENT_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });

  return response;
}
