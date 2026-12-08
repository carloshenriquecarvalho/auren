"use client";

import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/app/lib/supabase/client";
import { produtos } from "@/app/lib/produtos";
import { LaunchClientRecord } from "@/app/lib/launchPlanTypes";
import styles from "@/app/plano-de-lancamento/plano-de-lancamento.module.css";

interface AdminPlanSummary {
  id: string;
  client_id: string;
  equipment_slug: string;
  launch_date: string | null;
  status: string;
  updated_at: string;
}

function generateAccessCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "AUREN-";
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

interface Props {
  initialUserEmail: string | null;
}

export default function AdminClients({ initialUserEmail }: Props) {
  const [userEmail, setUserEmail] = useState<string | null>(initialUserEmail);
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [clients, setClients] = useState<LaunchClientRecord[]>([]);
  const [plans, setPlans] = useState<AdminPlanSummary[]>([]);
  const [consultores, setConsultores] = useState<string[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [nomeCliente, setNomeCliente] = useState("");
  const [clinicaNome, setClinicaNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [consultorNome, setConsultorNome] = useState("");
  const [numeroPedido, setNumeroPedido] = useState("");
  const [dataCompra, setDataCompra] = useState("");
  const [equipamentosSlugs, setEquipamentosSlugs] = useState<string[]>([]);
  const [accessCode, setAccessCode] = useState(() => generateAccessCode());
  const [ativo, setAtivo] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastCreatedInvite, setLastCreatedInvite] = useState<{
    nome: string;
    email: string;
    code: string;
  } | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);
  const [actionClientId, setActionClientId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [actionFeedback, setActionFeedback] = useState<string | null>(null);

  const fetchAdminData = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const res = await fetch("/api/admin/launch-clients");
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setListError(data.error || "Erro ao carregar dados.");
        return;
      }
      setClients(data.clients ?? []);
      setPlans(data.plans ?? []);
      setConsultores(data.consultores ?? []);
    } catch {
      setListError("Erro de conexão ao buscar clientes.");
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    if (!userEmail) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/admin/launch-clients");
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.ok) {
          setListError(data.error || "Erro ao carregar dados.");
          return;
        }
        setClients(data.clients ?? []);
        setPlans(data.plans ?? []);
        setConsultores(data.consultores ?? []);
      } catch {
        if (!cancelled) setListError("Erro de conexão ao buscar clientes.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [userEmail]);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: loginEmail.trim(),
        password: loginPassword,
      });

      if (error || !data.user) {
        setAuthError(error?.message || "Credenciais inválidas.");
        setAuthLoading(false);
        return;
      }

      setUserEmail(data.user.email ?? loginEmail.trim());
    } catch {
      setAuthError("Erro ao autenticar com o Supabase.");
    } finally {
      setAuthLoading(false);
    }
  }

  async function handleAdminLogout() {
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setUserEmail(null);
    setClients([]);
    setPlans([]);
  }

  function resetForm() {
    setEditingId(null);
    setEmail("");
    setNomeCliente("");
    setClinicaNome("");
    setTelefone("");
    setConsultorNome("");
    setNumeroPedido("");
    setDataCompra("");
    setEquipamentosSlugs([]);
    setAccessCode(generateAccessCode());
    setAtivo(true);
    setFormError(null);
  }

  function handleStartEdit(c: LaunchClientRecord) {
    setEditingId(c.id);
    setEmail(c.email);
    setNomeCliente(c.nome_cliente);
    setClinicaNome(c.clinica_nome || "");
    setTelefone(c.telefone || "");
    setConsultorNome(c.consultor_nome || "");
    setNumeroPedido(c.numero_pedido || "");
    setDataCompra(c.data_compra || "");
    setEquipamentosSlugs(c.equipamentos_slugs ?? []);
    setAccessCode(""); // Em branco mantém o código atual
    setAtivo(c.ativo !== false);
    setFormError(null);
    setLastCreatedInvite(null);
  }

  function toggleEquipment(slug: string) {
    setEquipamentosSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  }

  async function handleSaveClient(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);

    if (equipamentosSlugs.length === 0) {
      setFormError("Selecione pelo menos 1 equipamento comprado pela cliente.");
      return;
    }

    if (!editingId && !accessCode.trim()) {
      setFormError("Informe ou gere um código de acesso para a nova cliente.");
      return;
    }

    setSaving(true);
    try {
      const codeToSave = accessCode.trim().toUpperCase();
      const res = await fetch("/api/admin/launch-clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingId,
          email,
          nome_cliente: nomeCliente,
          clinica_nome: clinicaNome,
          telefone,
          consultor_nome: consultorNome,
          numero_pedido: numeroPedido,
          equipamentos_slugs: equipamentosSlugs,
          data_compra: dataCompra || null,
          access_code: codeToSave || null,
          ativo,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setFormError(data.error || "Não foi possível salvar a cliente.");
        setSaving(false);
        return;
      }

      if (codeToSave) {
        setLastCreatedInvite({
          nome: nomeCliente.trim(),
          email: email.trim().toLowerCase(),
          code: codeToSave,
        });
      }

      resetForm();
      await fetchAdminData();
    } catch {
      setFormError("Erro de conexão ao salvar cliente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleCopyInvite() {
    if (!lastCreatedInvite) return;
    const origin = typeof window !== "undefined" ? window.location.origin : "";
    const msg = `Olá, ${lastCreatedInvite.nome}! Parabéns pela aquisição da sua nova tecnologia com a AUREN! ✨\n\nLiberamos seu acesso exclusivo ao nosso Portal de Lançamento Estratégico, onde você poderá gerar e baixar em PDF o cronograma completo de 30 dias para promover os procedimentos na sua clínica:\n\n🔗 Link: ${origin}/plano-de-lancamento/login\n📧 E-mail: ${lastCreatedInvite.email}\n🔑 Código de acesso: ${lastCreatedInvite.code}\n\nQualquer dúvida, conte com a nossa equipe!`;
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 2500);
    } catch {
      // fallback
    }
  }

  async function handleToggleActive(c: LaunchClientRecord) {
    const nextAtivo = c.ativo === false;
    setListError(null);
    setActionFeedback(null);
    setActionClientId(c.id);
    setConfirmDeleteId(null);

    try {
      const res = await fetch("/api/admin/launch-clients", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: c.id, ativo: nextAtivo }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setListError(data.error || "Não foi possível alterar o status do acesso.");
        return;
      }

      setClients((prev) =>
        prev.map((item) => (item.id === c.id ? { ...item, ativo: nextAtivo } : item))
      );
      if (editingId === c.id) {
        setAtivo(nextAtivo);
      }
      setActionFeedback(
        nextAtivo
          ? `Acesso de ${c.nome_cliente} reativado.`
          : `Acesso de ${c.nome_cliente} desativado.`
      );
    } catch {
      setListError("Erro de conexão ao alterar o status do acesso.");
    } finally {
      setActionClientId(null);
    }
  }

  async function handleDeleteClient(c: LaunchClientRecord) {
    setListError(null);
    setActionFeedback(null);
    setActionClientId(c.id);

    try {
      const res = await fetch(`/api/admin/launch-clients?id=${encodeURIComponent(c.id)}`, {
        method: "DELETE",
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setListError(data.error || "Não foi possível apagar o acesso.");
        return;
      }

      setClients((prev) => prev.filter((item) => item.id !== c.id));
      setPlans((prev) => prev.filter((plan) => plan.client_id !== c.id));
      if (editingId === c.id) {
        resetForm();
      }
      setConfirmDeleteId(null);
      setActionFeedback(`Acesso de ${c.nome_cliente} apagado permanentemente.`);
    } catch {
      setListError("Erro de conexão ao apagar o acesso.");
    } finally {
      setActionClientId(null);
    }
  }

  // Tela de login da equipe interna AUREN (Supabase Auth)
  if (!userEmail) {
    return (
      <section className={styles.loginSection}>
        <div className={styles.loginCard}>
          <span className="section-label">Área Interna • Equipe AUREN</span>
          <h1 className={styles.loginTitle}>Gestão de Clientes</h1>
          <p className={styles.loginSub}>
            Entre com sua conta interna da AUREN (Supabase Auth) para liberar
            acessos ao Plano de Lançamento Estratégico.
          </p>

          {authError && <div className={styles.errorBox}>{authError}</div>}

          <form onSubmit={handleAdminLogin}>
            <div className={styles.formGroup}>
              <label htmlFor="admin-email" className={styles.label}>
                E-mail corporativo
              </label>
              <input
                id="admin-email"
                type="email"
                required
                className={styles.input}
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label htmlFor="admin-pass" className={styles.label}>
                Senha
              </label>
              <input
                id="admin-pass"
                type="password"
                required
                className={styles.input}
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={authLoading}
              className={`${styles.primaryBtn} ${styles.fullWidth}`}
            >
              {authLoading ? "Entrando..." : "Entrar no Painel Admin"}
            </button>
          </form>
        </div>
      </section>
    );
  }

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <div className={styles.heroBadge}>
              <span className={styles.heroDivider} aria-hidden="true" />
              <span className="section-label">Administração • Pós-Venda AUREN</span>
            </div>
            <h1 className={styles.heroTitle}>
              Liberação de <em>Clientes & Equipamentos</em>
            </h1>
            <p className={styles.heroSub}>
              Cadastre clientes que acabaram de fechar pedido, vincule a tecnologia
              adquirida e gere o código exclusivo de acesso ao Plano de Lançamento.
            </p>
          </div>

          <div className={styles.heroMeta}>
            <div className={styles.clientPill}>
              <div className={styles.clientPillName}>Equipe AUREN</div>
              <div className={styles.clientPillSub}>{userEmail}</div>
            </div>
            <button type="button" onClick={handleAdminLogout} className={styles.logoutBtn}>
              Sair do Admin
            </button>
          </div>
        </div>
      </section>

      <div className={styles.wrapper}>
        {lastCreatedInvite && (
          <div className={styles.successBox}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
              }}
            >
              <div>
                <strong>Acesso salvo para {lastCreatedInvite.nome}!</strong>
                <div style={{ marginTop: 4 }}>
                  E-mail: <code>{lastCreatedInvite.email}</code> • Código:{" "}
                  <code>{lastCreatedInvite.code}</code>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className={styles.goldBtn}
              >
                {copiedInvite ? "✓ Convite copiado!" : "Copiar mensagem p/ WhatsApp"}
              </button>
            </div>
          </div>
        )}

        <div className={styles.adminLayout}>
          {/* FORMULÁRIO */}
          <form className={styles.card} onSubmit={handleSaveClient}>
            <span className="section-label">
              {editingId ? "Editando cadastro" : "Novo acesso de cliente"}
            </span>
            <h2 style={{ fontSize: "1.45rem", margin: "6px 0 18px" }}>
              {editingId ? "Atualizar Cliente" : "Liberar Acesso"}
            </h2>

            {formError && <div className={styles.errorBox}>{formError}</div>}

            <div className={styles.formGroup}>
              <label className={styles.label}>Nome da Cliente *</label>
              <input
                required
                className={styles.input}
                placeholder="Ex.: Dra. Juliana Mendes"
                value={nomeCliente}
                onChange={(e) => setNomeCliente(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>E-mail de Login *</label>
              <input
                type="email"
                required
                className={styles.input}
                placeholder="cliente@clinica.com.br"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Nome da Clínica</label>
              <input
                className={styles.input}
                placeholder="Ex.: Instituto Bellavita"
                value={clinicaNome}
                onChange={(e) => setClinicaNome(e.target.value)}
              />
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>WhatsApp</label>
                <input
                  className={styles.input}
                  placeholder="(61) 99999-9999"
                  value={telefone}
                  onChange={(e) => setTelefone(e.target.value)}
                />
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Nº Pedido (Bling)</label>
                <input
                  className={styles.input}
                  placeholder="Opcional"
                  value={numeroPedido}
                  onChange={(e) => setNumeroPedido(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.formGrid}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Consultor AUREN</label>
                <input
                  list="consultores-auren-list"
                  className={styles.input}
                  placeholder="Selecione ou digite"
                  value={consultorNome}
                  onChange={(e) => setConsultorNome(e.target.value)}
                />
                <datalist id="consultores-auren-list">
                  {consultores.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              <div className={styles.formGroup}>
                <label className={styles.label}>Data da Compra</label>
                <input
                  type="date"
                  className={styles.input}
                  value={dataCompra}
                  onChange={(e) => setDataCompra(e.target.value)}
                />
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>Equipamento(s) Comprado(s) *</label>
              <div className={styles.chipGrid}>
                {produtos.map((p) => {
                  const selected = equipamentosSlugs.includes(p.slug);
                  return (
                    <button
                      key={p.slug}
                      type="button"
                      onClick={() => toggleEquipment(p.slug)}
                      className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                    >
                      {selected ? "✓ " : "+ "}
                      {p.nome}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className={styles.formGroup}>
              <label className={styles.label}>
                {editingId
                  ? "Novo Código de Acesso (deixe vazio para manter o atual)"
                  : "Código de Acesso Exclusivo *"}
              </label>
              <div style={{ display: "flex", gap: 8 }}>
                <input
                  className={styles.input}
                  placeholder="Ex.: AUREN-7K9M"
                  value={accessCode}
                  onChange={(e) => setAccessCode(e.target.value.toUpperCase())}
                />
                <button
                  type="button"
                  onClick={() => setAccessCode(generateAccessCode())}
                  className={styles.secondaryBtn}
                  style={{ whiteSpace: "nowrap" }}
                >
                  Gerar
                </button>
              </div>
            </div>

            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: "0.88rem",
                marginBottom: 18,
                cursor: "pointer",
              }}
            >
              <input
                type="checkbox"
                checked={ativo}
                onChange={(e) => setAtivo(e.target.checked)}
                style={{ accentColor: "#B8962E" }}
              />
              Acesso ativo para a cliente
            </label>

            <div style={{ display: "flex", gap: 10 }}>
              <button
                type="submit"
                disabled={saving}
                className={`${styles.primaryBtn} ${styles.fullWidth}`}
              >
                {saving
                  ? "Salvando..."
                  : editingId
                  ? "Salvar alterações"
                  : "Cadastrar e Liberar Acesso"}
              </button>
              {editingId && (
                <button type="button" onClick={resetForm} className={styles.secondaryBtn}>
                  Cancelar
                </button>
              )}
            </div>
          </form>

          {/* LISTA DE CLIENTES */}
          <div className={styles.card}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 16,
              }}
            >
              <div>
                <span className="section-label">Clientes Cadastradas</span>
                <h2 style={{ fontSize: "1.45rem", marginTop: 4 }}>
                  Acessos Liberados ({clients.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={fetchAdminData}
                disabled={loadingList}
                className={styles.secondaryBtn}
              >
                {loadingList ? "Atualizando..." : "Atualizar"}
              </button>
            </div>

            {listError && <div className={styles.errorBox}>{listError}</div>}
            {actionFeedback && <div className={styles.successBox}>{actionFeedback}</div>}

            {clients.length === 0 && !loadingList ? (
              <p style={{ color: "var(--graphite-600)", fontSize: "0.9rem" }}>
                Nenhuma cliente cadastrada ainda. Use o formulário ao lado para
                liberar o primeiro acesso.
              </p>
            ) : (
              <div className={styles.tableWrap}>
                <table className={styles.table}>
                  <thead>
                    <tr>
                      <th>Cliente / Clínica</th>
                      <th>Equipamentos</th>
                      <th>Status</th>
                      <th>Planos</th>
                      <th>Ação</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map((c) => {
                      const clientPlans = plans.filter((p) => p.client_id === c.id);
                      return (
                        <tr key={c.id}>
                          <td>
                            <strong>{c.nome_cliente}</strong>
                            <div style={{ fontSize: "0.78rem", color: "var(--graphite-600)" }}>
                              {c.clinica_nome ? `${c.clinica_nome} • ` : ""}
                              {c.email}
                            </div>
                            {c.consultor_nome && (
                              <div style={{ fontSize: "0.74rem", color: "var(--gold-muted)" }}>
                                Consultor: {c.consultor_nome}
                              </div>
                            )}
                          </td>
                          <td>
                            {(c.equipamentos_slugs ?? []).map((slug) => {
                              const prod = produtos.find((p) => p.slug === slug);
                              return (
                                <span
                                  key={slug}
                                  className={`${styles.statusBadge} ${styles.statusDone}`}
                                  style={{ marginRight: 4 }}
                                >
                                  {prod?.nome ?? slug}
                                </span>
                              );
                            })}
                          </td>
                          <td>
                            <span
                              className={`${styles.statusBadge} ${
                                c.ativo !== false ? styles.statusDone : styles.statusPending
                              }`}
                            >
                              {c.ativo !== false ? "Ativo" : "Inativo"}
                            </span>
                          </td>
                          <td>
                            {clientPlans.length > 0 ? (
                              <span style={{ fontWeight: 600, color: "#1f6b36" }}>
                                {clientPlans.length} gerado(s)
                              </span>
                            ) : (
                              <span style={{ color: "var(--graphite-400)" }}>Pendente</span>
                            )}
                          </td>
                          <td>
                            <div className={styles.actionBtnGroup}>
                              <button
                                type="button"
                                onClick={() => handleStartEdit(c)}
                                disabled={actionClientId === c.id}
                                className={styles.secondaryBtn}
                                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                onClick={() => handleToggleActive(c)}
                                disabled={actionClientId === c.id}
                                className={styles.secondaryBtn}
                                style={{ padding: "6px 12px", fontSize: "0.78rem" }}
                              >
                                {actionClientId === c.id
                                  ? "..."
                                  : c.ativo !== false
                                  ? "Desativar"
                                  : "Reativar"}
                              </button>
                              {confirmDeleteId === c.id ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => handleDeleteClient(c)}
                                    disabled={actionClientId === c.id}
                                    className={styles.dangerBtn}
                                  >
                                    {actionClientId === c.id ? "Apagando..." : "Confirmar"}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    disabled={actionClientId === c.id}
                                    className={styles.secondaryBtn}
                                    style={{ padding: "6px 10px", fontSize: "0.78rem" }}
                                  >
                                    Não
                                  </button>
                                </>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteId(c.id)}
                                  disabled={actionClientId === c.id}
                                  className={styles.dangerBtn}
                                >
                                  Apagar
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
