import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";

export async function POST() {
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

  const response = NextResponse.json({ ok: true });
  response.cookies.set(CLIENT_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });

  return response;
}
