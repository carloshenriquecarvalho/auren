import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";
import { generateLaunchPlan } from "@/app/lib/launchPlanEngine";
import { LaunchBriefing } from "@/app/lib/launchPlanTypes";
import { CLIENT_SESSION_COOKIE } from "@/app/lib/launchConstants";

export async function POST(request: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(CLIENT_SESSION_COOKIE)?.value;

    if (!token) {
      return NextResponse.json(
        { ok: false, error: "Sessão expirada. Faça login novamente." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const equipmentSlug = String(body?.equipmentSlug ?? "").trim();
    const briefing = body?.briefing as LaunchBriefing | undefined;

    if (!equipmentSlug || !briefing) {
      return NextResponse.json(
        { ok: false, error: "Dados incompletos para gerar o plano." },
        { status: 400 }
      );
    }

    const generatedPlan = generateLaunchPlan(equipmentSlug, briefing);

    const supabase = await createSupabaseServerClient();
    const { data, error } = await supabase.rpc("auren_launch_save_plan", {
      p_token: token,
      p_equipment_slug: equipmentSlug,
      p_launch_date: briefing.dataLancamento || null,
      p_briefing_data: briefing,
      p_generated_plan: generatedPlan,
    });

    if (error) {
      console.error("[auren_launch_save_plan] RPC error:", error);
      return NextResponse.json(
        { ok: false, error: "Não foi possível salvar seu plano no banco de dados." },
        { status: 500 }
      );
    }

    const result = data as { ok?: boolean; error?: string; plan?: unknown } | null;

    if (!result?.ok) {
      return NextResponse.json(
        { ok: false, error: result?.error ?? "Não foi possível salvar o plano." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      plan: result.plan,
      generatedPlan,
    });
  } catch (err) {
    console.error("[POST /api/launch/plans] Unexpected error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro inesperado ao gerar o plano de lançamento." },
      { status: 500 }
    );
  }
}
