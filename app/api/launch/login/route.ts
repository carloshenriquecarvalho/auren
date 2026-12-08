import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body?.email ?? "").trim().toLowerCase();
    const accessCode = String(body?.accessCode ?? "").trim().toUpperCase();

    if (!email || !accessCode) {
      return NextResponse.json(
        { ok: false, error: "Informe seu e-mail e o código de acesso enviado pela AUREN." },
        { status: 400 }
      );
    }

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("auren_launch_login", {
      p_email: email,
      p_access_code: accessCode,
    });

    if (error) {
      console.error("[auren_launch_login] RPC error:", error);
      return NextResponse.json(
        {
          ok: false,
          error:
            "Não foi possível validar seu acesso no momento. Verifique se o schema SQL do portal foi aplicado no Supabase.",
        },
        { status: 500 }
      );
    }

    const result = data as {
      ok?: boolean;
      error?: string;
      token?: string;
      expires_at?: string;
      client?: unknown;
    } | null;

    if (!result?.ok || !result.token) {
      return NextResponse.json(
        { ok: false, error: result?.error ?? "Credenciais inválidas." },
        { status: 401 }
      );
    }

    const response = NextResponse.json({
      ok: true,
      client: result.client,
    });

    const isHttps =
      request.headers.get("x-forwarded-proto")?.includes("https") ||
      new URL(request.url).protocol === "https:";

    response.cookies.set(CLIENT_SESSION_COOKIE, result.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 30, // 30 dias
    });

    return response;
  } catch (err) {
    console.error("[POST /api/launch/login] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro inesperado ao processar o login." },
      { status: 500 }
    );
  }
}
