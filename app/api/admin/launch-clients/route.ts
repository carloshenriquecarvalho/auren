import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/app/lib/supabase/server";

export async function GET() {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
    }

    const [clientsRes, plansRes, consultoresRes] = await Promise.all([
      supabase
        .from("auren_launch_clients")
        .select(
          "id, email, nome_cliente, clinica_nome, telefone, consultor_nome, numero_pedido, equipamentos_slugs, data_compra, ativo, ultimo_acesso_em, created_at"
        )
        .order("created_at", { ascending: false }),
      supabase
        .from("auren_launch_plans")
        .select("id, client_id, equipment_slug, launch_date, status, updated_at"),
      supabase
        .from("consultores")
        .select("nome, ativo")
        .order("nome", { ascending: true }),
    ]);

    if (clientsRes.error) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Erro ao ler auren_launch_clients. Verifique se o SQL supabase/auren_launch_schema.sql foi executado no Supabase.",
          details: clientsRes.error.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ok: true,
      clients: clientsRes.data ?? [],
      plans: plansRes.data ?? [],
      consultores: (consultoresRes.data ?? []).map((c) => c.nome),
    });
  } catch (err) {
    console.error("[GET /api/admin/launch-clients] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro ao carregar clientes." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
    }

    const body = await request.json();

    const { data, error } = await supabase.rpc("auren_launch_admin_upsert_client", {
      p_id: body.id || null,
      p_email: body.email || null,
      p_nome_cliente: body.nome_cliente || null,
      p_clinica_nome: body.clinica_nome || null,
      p_telefone: body.telefone || null,
      p_consultor_nome: body.consultor_nome || null,
      p_numero_pedido: body.numero_pedido || null,
      p_equipamentos_slugs: Array.isArray(body.equipamentos_slugs)
        ? body.equipamentos_slugs
        : [],
      p_data_compra: body.data_compra || null,
      p_access_code: body.access_code || null,
      p_ativo: typeof body.ativo === "boolean" ? body.ativo : true,
    });

    if (error) {
      console.error("[auren_launch_admin_upsert_client] RPC error:", error);
      return NextResponse.json(
        { ok: false, error: error.message || "Erro ao salvar cliente." },
        { status: 500 }
      );
    }

    const result = data as { ok?: boolean; error?: string; client?: unknown } | null;
    if (!result?.ok) {
      return NextResponse.json(
        { ok: false, error: result?.error ?? "Não foi possível salvar a cliente." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, client: result.client });
  } catch (err) {
    console.error("[POST /api/admin/launch-clients] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro inesperado ao salvar cliente." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
    }

    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id.trim() : "";
    const ativo = body?.ativo;

    if (!id || typeof ativo !== "boolean") {
      return NextResponse.json(
        { ok: false, error: "Informe o id da cliente e o novo status ativo." },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from("auren_launch_clients")
      .update({ ativo })
      .eq("id", id)
      .select(
        "id, email, nome_cliente, clinica_nome, telefone, consultor_nome, numero_pedido, equipamentos_slugs, data_compra, ativo, ultimo_acesso_em, created_at"
      )
      .single();

    if (error || !data) {
      console.error("[PATCH /api/admin/launch-clients] Error:", error);
      return NextResponse.json(
        { ok: false, error: error?.message || "Cliente não encontrado." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true, client: data });
  } catch (err) {
    console.error("[PATCH /api/admin/launch-clients] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro inesperado ao atualizar status do acesso." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ ok: false, error: "Não autorizado." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id")?.trim() || "";

    if (!id) {
      try {
        const body = await request.json();
        if (typeof body?.id === "string") {
          id = body.id.trim();
        }
      } catch {
        // Sem body JSON; segue validação abaixo
      }
    }

    if (!id) {
      return NextResponse.json(
        { ok: false, error: "Informe o id do acesso que deseja apagar." },
        { status: 400 }
      );
    }

    const { error } = await supabase
      .from("auren_launch_clients")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("[DELETE /api/admin/launch-clients] Error:", error);
      return NextResponse.json(
        { ok: false, error: error.message || "Não foi possível apagar o acesso." },
        { status: 400 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[DELETE /api/admin/launch-clients] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Erro inesperado ao apagar acesso." },
      { status: 500 }
    );
  }
}
