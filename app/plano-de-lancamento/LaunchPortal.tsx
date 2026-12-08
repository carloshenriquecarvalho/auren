"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { getProduto } from "@/app/lib/produtos";
import { getEquipmentPlaybook } from "@/app/lib/launchPlaybooks";
import {
  BasePacientes,
  FormatoLancamento,
  GeneratedLaunchPlan,
  LaunchBriefing,
  LaunchClientRecord,
  PerfilPublico,
  SavedLaunchPlanRecord,
  TamanhoEquipe,
  VerbaTrafego,
} from "@/app/lib/launchPlanTypes";
import { generateLaunchPlanPdf } from "@/app/lib/launchPlanPdf";
import { formatBRL } from "@/app/lib/roi";
import styles from "./plano-de-lancamento.module.css";

interface Props {
  client: LaunchClientRecord;
  initialPlans: SavedLaunchPlanRecord[];
}

const CANAIS_OPCOES = [
  { id: "instagram", label: "Instagram" },
  { id: "whatsapp", label: "WhatsApp / Lista VIP" },
  { id: "trafego-pago", label: "Tráfego Pago (Meta/Google)" },
  { id: "indicacoes", label: "Indicações de Pacientes" },
  { id: "parcerias", label: "Parcerias Locais" },
];

function getDefaultLaunchDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 14);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildInitialBriefing(
  client: LaunchClientRecord,
  equipmentSlug: string,
  existing?: SavedLaunchPlanRecord
): LaunchBriefing {
  if (existing?.briefing_data && existing.briefing_data.clinicaNome) {
    return existing.briefing_data;
  }

  const produto = getProduto(equipmentSlug);
  const playbook = getEquipmentPlaybook(equipmentSlug);

  return {
    clinicaNome: client.clinica_nome || "",
    profissionalNome: client.nome_cliente || "",
    cidadeBairro: "",
    instagram: "",
    whatsapp: client.telefone || "",
    tamanhoEquipe: "enxuta",
    perfilPublico: "intermediario",
    basePacientes: "200-1000",
    canaisAtivos: ["instagram", "whatsapp", "indicacoes"],
    procedimentosFoco: produto?.indicacoes.slice(0, 3) ?? [],
    dataLancamento: getDefaultLaunchDate(),
    formatoLancamento: "hibrido",
    verbaTrafego: "ate-1000",
    ticketMedio: playbook.ticketMedioSugerido,
    metaVendasMes1: playbook.metaSessoesSugerida,
    diferencialClinica: "",
  };
}

export default function LaunchPortal({ client, initialPlans }: Props) {
  const clientSlugs = client.equipamentos_slugs ?? [];

  const [plansMap, setPlansMap] = useState<Record<string, SavedLaunchPlanRecord>>(() => {
    const map: Record<string, SavedLaunchPlanRecord> = {};
    for (const p of initialPlans) {
      map[p.equipment_slug] = p;
    }
    return map;
  });

  const [selectedSlug, setSelectedSlug] = useState<string>(clientSlugs[0] ?? "");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [mode, setMode] = useState<"wizard" | "plan">(() =>
    clientSlugs[0] && plansMap[clientSlugs[0]] ? "plan" : "wizard"
  );
  const [activeTab, setActiveTab] = useState<"visao" | "cronograma" | "marketing" | "execucao">(
    "visao"
  );

  const [briefing, setBriefing] = useState<LaunchBriefing>(() =>
    buildInitialBriefing(client, clientSlugs[0] ?? "", plansMap[clientSlugs[0] ?? ""])
  );

  const [saving, setSaving] = useState(false);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  const selectedProduto = useMemo(
    () => (selectedSlug ? getProduto(selectedSlug) : undefined),
    [selectedSlug]
  );

  const currentSaved = selectedSlug ? plansMap[selectedSlug] : undefined;
  const activePlan: GeneratedLaunchPlan | undefined = currentSaved?.generated_plan;

  function handleSelectEquipment(slug: string) {
    setSelectedSlug(slug);
    const saved = plansMap[slug];
    setBriefing(buildInitialBriefing(client, slug, saved));
    setStep(1);
    setError(null);
    setMode(saved ? "plan" : "wizard");
    setActiveTab("visao");
  }

  function toggleArrayValue(field: "canaisAtivos" | "procedimentosFoco", value: string) {
    setBriefing((prev) => {
      const current = prev[field];
      const exists = current.includes(value);
      return {
        ...prev,
        [field]: exists ? current.filter((v) => v !== value) : [...current, value],
      };
    });
  }

  async function handleGenerateAndSave(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedSlug) return;
    setError(null);

    if (!briefing.clinicaNome.trim() || !briefing.profissionalNome.trim()) {
      setError("Preencha o nome da clínica e o nome da profissional responsável no Passo 1.");
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/launch/plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          equipmentSlug: selectedSlug,
          briefing,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Não foi possível salvar seu plano.");
        setSaving(false);
        return;
      }

      const savedRecord: SavedLaunchPlanRecord = data.plan;
      setPlansMap((prev) => ({
        ...prev,
        [selectedSlug]: savedRecord,
      }));
      setMode("plan");
      setActiveTab("visao");
    } catch {
      setError("Erro de conexão ao gerar o plano. Tente novamente.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDownloadPdf() {
    if (!activePlan) return;
    setExportingPdf(true);
    try {
      await generateLaunchPlanPdf(activePlan, currentSaved?.briefing_data ?? briefing);
    } finally {
      setExportingPdf(false);
    }
  }

  async function handleCopyScript(text: string, idx: number) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 2200);
    } catch {
      // fallback silencioso
    }
  }

  async function handleLogout() {
    await fetch("/api/launch/logout", { method: "POST", credentials: "same-origin" });
    window.location.assign("/plano-de-lancamento/login");
  }

  return (
    <>
      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div>
            <div className={styles.heroBadge}>
              <span className={styles.heroDivider} aria-hidden="true" />
              <span className="section-label">Portal Exclusivo • Pós-Venda AUREN</span>
            </div>
            <h1 className={styles.heroTitle}>
              Seu Plano de <em>Lançamento Estratégico</em>
            </h1>
            <p className={styles.heroSub}>
              Preencha os dados da sua clínica para gerar um cronograma prático de
              30 dias, ideias de marketing e scripts de vendas sob medida para a
              tecnologia que você adquiriu com a AUREN.
            </p>
          </div>

          <div className={styles.heroMeta}>
            <div className={styles.clientPill}>
              <div className={styles.clientPillName}>{client.nome_cliente}</div>
              <div className={styles.clientPillSub}>
                {client.clinica_nome || client.email}
                {client.consultor_nome ? ` • Consultor: ${client.consultor_nome}` : ""}
              </div>
            </div>
            <button type="button" onClick={handleLogout} className={styles.logoutBtn}>
              Sair da conta
            </button>
          </div>
        </div>
      </section>

      <div className={styles.wrapper}>
        {/* EQUIPAMENTOS DA CLIENTE */}
        {clientSlugs.length === 0 ? (
          <div className={styles.card}>
            <h2>Nenhum equipamento vinculado ainda</h2>
            <p style={{ marginTop: 10 }}>
              Seu acesso foi criado, mas ainda não há uma tecnologia associada ao
              seu cadastro. Fale com seu consultor AUREN pelo WhatsApp para liberar
              o equipamento adquirido.
            </p>
          </div>
        ) : (
          <>
            <div style={{ marginBottom: 14 }}>
              <span className="section-label">
                {clientSlugs.length > 1
                  ? "Selecione a tecnologia adquirida"
                  : "Sua tecnologia adquirida"}
              </span>
            </div>

            <div className={styles.equipmentStrip}>
              {clientSlugs.map((slug) => {
                const prod = getProduto(slug);
                const hasPlan = Boolean(plansMap[slug]);
                const active = slug === selectedSlug;
                return (
                  <button
                    key={slug}
                    type="button"
                    onClick={() => handleSelectEquipment(slug)}
                    className={`${styles.equipmentCard} ${
                      active ? styles.equipmentCardActive : ""
                    }`}
                  >
                    {prod?.imagem && (
                      <Image
                        src={prod.imagem}
                        alt={prod.nome}
                        width={68}
                        height={68}
                        className={styles.equipmentThumb}
                      />
                    )}
                    <div>
                      <div className={styles.equipmentName}>{prod?.nome ?? slug}</div>
                      <div className={styles.equipmentTag}>
                        {prod ? `${prod.tag} • ${prod.badge}` : "Equipamento AUREN"}
                      </div>
                      <span
                        className={`${styles.statusBadge} ${
                          hasPlan ? styles.statusDone : styles.statusPending
                        }`}
                      >
                        {hasPlan ? "Plano gerado" : "Aguardando briefing"}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {error && (
              <div className={styles.errorBox} role="alert">
                {error}
              </div>
            )}

            {/* MODO 1: WIZARD DE BRIEFING */}
            {mode === "wizard" && (
              <form className={styles.card} onSubmit={handleGenerateAndSave}>
                <div className={styles.stepper} role="tablist">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className={`${styles.stepBtn} ${step === 1 ? styles.stepBtnActive : ""}`}
                  >
                    <span className={styles.stepNum}>1</span> Identidade da Clínica
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className={`${styles.stepBtn} ${step === 2 ? styles.stepBtnActive : ""}`}
                  >
                    <span className={styles.stepNum}>2</span> Público & Procedimentos
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    className={`${styles.stepBtn} ${step === 3 ? styles.stepBtnActive : ""}`}
                  >
                    <span className={styles.stepNum}>3</span> Lançamento & Metas
                  </button>
                </div>

                {/* PASSO 1 */}
                {step === 1 && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="clinicaNome">
                        Nome da Clínica *
                      </label>
                      <input
                        id="clinicaNome"
                        required
                        className={styles.input}
                        placeholder="Ex.: Clínica Lumière Estética"
                        value={briefing.clinicaNome}
                        onChange={(e) =>
                          setBriefing({ ...briefing, clinicaNome: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="profissionalNome">
                        Nome da Profissional / Responsável *
                      </label>
                      <input
                        id="profissionalNome"
                        required
                        className={styles.input}
                        placeholder="Ex.: Dra. Mariana Costa"
                        value={briefing.profissionalNome}
                        onChange={(e) =>
                          setBriefing({ ...briefing, profissionalNome: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="cidadeBairro">
                        Cidade e Bairro de atuação
                      </label>
                      <input
                        id="cidadeBairro"
                        className={styles.input}
                        placeholder="Ex.: Brasília — Asa Sul"
                        value={briefing.cidadeBairro}
                        onChange={(e) =>
                          setBriefing({ ...briefing, cidadeBairro: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="instagram">
                        Instagram da Clínica
                      </label>
                      <input
                        id="instagram"
                        className={styles.input}
                        placeholder="@suaclinica"
                        value={briefing.instagram}
                        onChange={(e) =>
                          setBriefing({ ...briefing, instagram: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="whatsapp">
                        WhatsApp de Agendamento
                      </label>
                      <input
                        id="whatsapp"
                        className={styles.input}
                        placeholder="(61) 99999-9999"
                        value={briefing.whatsapp}
                        onChange={(e) =>
                          setBriefing({ ...briefing, whatsapp: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="tamanhoEquipe">
                        Estrutura da Equipe
                      </label>
                      <select
                        id="tamanhoEquipe"
                        className={styles.select}
                        value={briefing.tamanhoEquipe}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            tamanhoEquipe: e.target.value as TamanhoEquipe,
                          })
                        }
                      >
                        <option value="solo">Atendimento solo (somente eu)</option>
                        <option value="enxuta">Equipe enxuta (2 a 4 pessoas)</option>
                        <option value="estruturada">Clínica estruturada (5+ pessoas)</option>
                      </select>
                    </div>
                  </div>
                )}

                {/* PASSO 2 */}
                {step === 2 && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="perfilPublico">
                        Perfil Predominante das Pacientes
                      </label>
                      <select
                        id="perfilPublico"
                        className={styles.select}
                        value={briefing.perfilPublico}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            perfilPublico: e.target.value as PerfilPublico,
                          })
                        }
                      >
                        <option value="alto-padrao">Alto Padrão / Boutique (exclusividade)</option>
                        <option value="intermediario">Intermediário Premium (valor + parcelamento)</option>
                        <option value="volume">Volume / Recorrência (pacotes acessíveis)</option>
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="basePacientes">
                        Tamanho da Base Atual de Pacientes
                      </label>
                      <select
                        id="basePacientes"
                        className={styles.select}
                        value={briefing.basePacientes}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            basePacientes: e.target.value as BasePacientes,
                          })
                        }
                      >
                        <option value="iniciando">Clínica nova / iniciando base</option>
                        <option value="ate-200">Até 200 pacientes cadastradas</option>
                        <option value="200-1000">De 200 a 1.000 pacientes</option>
                        <option value="mais-1000">Mais de 1.000 pacientes</option>
                      </select>
                    </div>

                    <div className={`${styles.formGroup} ${styles.spanFull}`}>
                      <span className={styles.label}>Canais de Marketing Ativos</span>
                      <div className={styles.chipGrid}>
                        {CANAIS_OPCOES.map((canal) => {
                          const selected = briefing.canaisAtivos.includes(canal.id);
                          return (
                            <button
                              key={canal.id}
                              type="button"
                              onClick={() => toggleArrayValue("canaisAtivos", canal.id)}
                              className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                            >
                              {selected ? "✓ " : "+ "}
                              {canal.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedProduto && (
                      <div className={`${styles.formGroup} ${styles.spanFull}`}>
                        <span className={styles.label}>
                          Procedimentos Foco com o {selectedProduto.nome}
                        </span>
                        <div className={styles.chipGrid}>
                          {selectedProduto.indicacoes.map((ind) => {
                            const selected = briefing.procedimentosFoco.includes(ind);
                            return (
                              <button
                                key={ind}
                                type="button"
                                onClick={() => toggleArrayValue("procedimentosFoco", ind)}
                                className={`${styles.chip} ${selected ? styles.chipSelected : ""}`}
                              >
                                {selected ? "✓ " : "+ "}
                                {ind}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* PASSO 3 */}
                {step === 3 && (
                  <div className={styles.formGrid}>
                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="dataLancamento">
                        Data Prevista do Lançamento (Dia D)
                      </label>
                      <input
                        id="dataLancamento"
                        type="date"
                        required
                        className={styles.input}
                        value={briefing.dataLancamento}
                        onChange={(e) =>
                          setBriefing({ ...briefing, dataLancamento: e.target.value })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="formatoLancamento">
                        Formato de Lançamento Preferido
                      </label>
                      <select
                        id="formatoLancamento"
                        className={styles.select}
                        value={briefing.formatoLancamento}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            formatoLancamento: e.target.value as FormatoLancamento,
                          })
                        }
                      >
                        <option value="hibrido">Híbrido (Campanha Digital + Evento Presencial)</option>
                        <option value="open-day">Open Day / Coquetel VIP na Clínica</option>
                        <option value="semana-avaliacoes">Semana de Avaliações & Condição Especial</option>
                        <option value="lista-vip-digital">Lançamento Digital + Lista VIP WhatsApp</option>
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="verbaTrafego">
                        Verba Prevista para Tráfego Pago (1º Mês)
                      </label>
                      <select
                        id="verbaTrafego"
                        className={styles.select}
                        value={briefing.verbaTrafego}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            verbaTrafego: e.target.value as VerbaTrafego,
                          })
                        }
                      >
                        <option value="organico">Apenas Orgânico (R$ 0 em anúncios)</option>
                        <option value="ate-1000">Até R$ 1.000/mês</option>
                        <option value="1000-3000">De R$ 1.000 a R$ 3.000/mês</option>
                        <option value="acima-3000">Acima de R$ 3.000/mês</option>
                      </select>
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="ticketMedio">
                        Valor Médio por Sessão (R$)
                      </label>
                      <input
                        id="ticketMedio"
                        type="number"
                        min={50}
                        step={10}
                        className={styles.input}
                        value={briefing.ticketMedio}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            ticketMedio: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </div>

                    <div className={styles.formGroup}>
                      <label className={styles.label} htmlFor="metaVendasMes1">
                        Meta de Sessões no 1º Mês
                      </label>
                      <input
                        id="metaVendasMes1"
                        type="number"
                        min={1}
                        className={styles.input}
                        value={briefing.metaVendasMes1}
                        onChange={(e) =>
                          setBriefing({
                            ...briefing,
                            metaVendasMes1: Number(e.target.value) || 1,
                          })
                        }
                      />
                    </div>

                    <div className={`${styles.formGroup} ${styles.spanFull}`}>
                      <label className={styles.label} htmlFor="diferencialClinica">
                        Diferencial da sua Clínica (Opcional)
                      </label>
                      <textarea
                        id="diferencialClinica"
                        className={styles.textarea}
                        placeholder="Ex.: Atendimento humanizado com café gourmet, estacionamento próprio, foco em resultados naturais..."
                        value={briefing.diferencialClinica}
                        onChange={(e) =>
                          setBriefing({ ...briefing, diferencialClinica: e.target.value })
                        }
                      />
                    </div>
                  </div>
                )}

                <div className={styles.wizardFooter}>
                  <div style={{ display: "flex", gap: 10 }}>
                    {step > 1 && (
                      <button
                        type="button"
                        onClick={() => setStep((s) => (s > 1 ? ((s - 1) as 1 | 2 | 3) : s))}
                        className={styles.secondaryBtn}
                      >
                        ← Voltar
                      </button>
                    )}
                    {activePlan && (
                      <button
                        type="button"
                        onClick={() => setMode("plan")}
                        className={styles.secondaryBtn}
                      >
                        Cancelar edição
                      </button>
                    )}
                  </div>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((s) => (s < 3 ? ((s + 1) as 1 | 2 | 3) : s))}
                      className={styles.primaryBtn}
                    >
                      Próximo passo →
                    </button>
                  ) : (
                    <button type="submit" disabled={saving} className={styles.goldBtn}>
                      {saving
                        ? "Gerando e salvando seu plano..."
                        : "Gerar Plano Estratégico Personalizado"}
                    </button>
                  )}
                </div>
              </form>
            )}

            {/* MODO 2: VISUALIZAÇÃO DO PLANO GERADO */}
            {mode === "plan" && activePlan && (
              <div>
                <div className={styles.planTopBar}>
                  <div>
                    <span className="section-label">Plano Personalizado Salvo</span>
                    <h2 className={styles.planTopTitle}>
                      Lançamento {activePlan.equipamentoNome} — {briefing.clinicaNome}
                    </h2>
                    <p className={styles.planTopSub}>
                      {activePlan.equipamentoCategoria} • {activePlan.resumoExecutivo.formatoEscolhidoLabel}
                    </p>
                  </div>

                  <div className={styles.planTopActions}>
                    <button
                      type="button"
                      onClick={() => {
                        setStep(1);
                        setMode("wizard");
                      }}
                      className={styles.secondaryBtn}
                    >
                      Editar Briefing
                    </button>
                    <button
                      type="button"
                      onClick={handleDownloadPdf}
                      disabled={exportingPdf}
                      className={styles.goldBtn}
                    >
                      {exportingPdf ? "Gerando PDF..." : "Baixar Plano Completo (PDF)"}
                    </button>
                  </div>
                </div>

                {/* KPIs */}
                <div className={styles.kpiGrid}>
                  <div className={`${styles.kpiCard} ${styles.kpiCardDark}`}>
                    <div className={styles.kpiLabel}>Meta Faturamento Mês 1</div>
                    <div className={styles.kpiValue}>
                      {formatBRL(activePlan.resumoExecutivo.metaFaturamentoMes1, 0)}
                    </div>
                    <div className={styles.kpiSub}>Projeção inicial do lançamento</div>
                  </div>
                  <div className={styles.kpiCard}>
                    <div className={styles.kpiLabel}>Meta de Sessões</div>
                    <div className={styles.kpiValue}>
                      {activePlan.resumoExecutivo.metaSessoesMes1} sessões
                    </div>
                    <div className={styles.kpiSub}>Primeiros 30 dias</div>
                  </div>
                  <div className={styles.kpiCard}>
                    <div className={styles.kpiLabel}>Ticket Base</div>
                    <div className={styles.kpiValue}>
                      {formatBRL(activePlan.resumoExecutivo.ticketSugerido, 0)}
                    </div>
                    <div className={styles.kpiSub}>Por sessão / referência</div>
                  </div>
                  <div className={styles.kpiCard}>
                    <div className={styles.kpiLabel}>Cronograma</div>
                    <div className={styles.kpiValue}>4 Fases</div>
                    <div className={styles.kpiSub}>D-14 até D30 com datas reais</div>
                  </div>
                </div>

                {/* ABAS */}
                <div className={styles.tabs} role="tablist">
                  <button
                    type="button"
                    onClick={() => setActiveTab("visao")}
                    className={`${styles.tabBtn} ${activeTab === "visao" ? styles.tabBtnActive : ""}`}
                  >
                    1. Estratégia & Ofertas
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("cronograma")}
                    className={`${styles.tabBtn} ${
                      activeTab === "cronograma" ? styles.tabBtnActive : ""
                    }`}
                  >
                    2. Cronograma 30 Dias
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("marketing")}
                    className={`${styles.tabBtn} ${
                      activeTab === "marketing" ? styles.tabBtnActive : ""
                    }`}
                  >
                    3. Conteúdo & Scripts WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("execucao")}
                    className={`${styles.tabBtn} ${
                      activeTab === "execucao" ? styles.tabBtnActive : ""
                    }`}
                  >
                    4. Tráfego, Checklist & Metas
                  </button>
                </div>

                {/* ABA 1: VISÃO GERAL & OFERTAS */}
                {activeTab === "visao" && (
                  <div>
                    <div className={styles.strategyBox}>
                      <div>
                        <div className={styles.strategyBlockLabel}>Posicionamento da Clínica</div>
                        <p>{activePlan.resumoExecutivo.posicionamento}</p>
                      </div>
                      <div>
                        <div className={styles.strategyBlockLabel}>
                          Promessa Central da Tecnologia
                        </div>
                        <p>{activePlan.resumoExecutivo.promessaCentral}</p>
                      </div>
                      <div>
                        <div className={styles.strategyBlockLabel}>
                          Público-Alvo & Procedimentos Prioritários
                        </div>
                        <p>{activePlan.resumoExecutivo.publicoAlvo}</p>
                      </div>
                    </div>

                    <div className={styles.offersGrid}>
                      {activePlan.ofertasSugeridas.map((offer) => (
                        <div key={offer.titulo} className={styles.offerCard}>
                          <span className="section-label">{offer.tipo}</span>
                          <h3 style={{ fontSize: "1.15rem" }}>{offer.titulo}</h3>
                          <div className={styles.offerPrice}>{offer.precoReferencia}</div>
                          <p style={{ fontSize: "0.88rem" }}>{offer.descricao}</p>
                          <div className={styles.offerTrigger}>
                            <strong>Gatilho:</strong> {offer.gatilho}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ABA 2: CRONOGRAMA */}
                {activeTab === "cronograma" && (
                  <div>
                    {activePlan.cronograma.map((phase) => (
                      <div key={phase.fase} className={styles.phaseCard}>
                        <div className={styles.phaseHeader}>
                          <div>
                            <span className="section-label">
                              {phase.fase} • {phase.periodoLabel}
                            </span>
                            <h3 className={styles.phaseTitle}>{phase.titulo}</h3>
                          </div>
                          <div className={styles.phaseDates}>
                            {phase.dataInicio} a {phase.dataFim}
                          </div>
                        </div>
                        <div className={styles.phaseObjective}>
                          <strong>Objetivo da fase:</strong> {phase.objetivo}
                        </div>
                        <div className={styles.actionList}>
                          {phase.acoes.map((acao) => (
                            <div key={`${phase.fase}-${acao.dia}`} className={styles.actionRow}>
                              <div>
                                <div className={styles.actionDay}>{acao.dia}</div>
                                <div className={styles.actionDate}>{acao.data}</div>
                              </div>
                              <div>
                                <div className={styles.actionTitle}>{acao.titulo}</div>
                                <p className={styles.actionDesc}>{acao.descricao}</p>
                                <div className={styles.actionMeta}>
                                  <span>
                                    <strong>Canal:</strong> {acao.canal}
                                  </span>
                                  <span>
                                    <strong>Responsável:</strong> {acao.responsavel}
                                  </span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* ABA 3: CONTEÚDO & SCRIPTS WHATSAPP */}
                {activeTab === "marketing" && (
                  <div>
                    <h3 style={{ marginBottom: 14 }}>Ideias de Conteúdo (Instagram)</h3>
                    <div className={styles.contentGrid}>
                      {activePlan.ideiasConteudo.map((idea, idx) => (
                        <div key={idx} className={styles.contentCard}>
                          <span className="section-label">{idea.formato}</span>
                          <h4 style={{ fontSize: "1.1rem" }}>{idea.titulo}</h4>
                          <p style={{ fontSize: "0.86rem" }}>
                            <strong>Gancho:</strong> &ldquo;{idea.gancho}&rdquo;
                          </p>
                          <p style={{ fontSize: "0.86rem" }}>{idea.roteiroCurto}</p>
                          <p style={{ fontSize: "0.82rem", color: "var(--gold-muted)", fontWeight: 600 }}>
                            CTA: {idea.cta}
                          </p>
                        </div>
                      ))}
                    </div>

                    <h3 style={{ marginBottom: 14 }}>Scripts Prontos de WhatsApp</h3>
                    {activePlan.scriptsWhatsapp.map((script, idx) => (
                      <div key={idx} className={styles.scriptCard}>
                        <div className={styles.scriptHeader}>
                          <div>
                            <span className="section-label">{script.momento}</span>
                            <h4 style={{ fontSize: "1.05rem", marginTop: 2 }}>{script.titulo}</h4>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopyScript(script.mensagem, idx)}
                            className={styles.secondaryBtn}
                          >
                            {copiedIdx === idx ? "✓ Copiado!" : "Copiar mensagem"}
                          </button>
                        </div>
                        <pre className={styles.scriptPre}>{script.mensagem}</pre>
                      </div>
                    ))}
                  </div>
                )}

                {/* ABA 4: TRÁFEGO, CHECKLIST & KPIs */}
                {activeTab === "execucao" && (
                  <div>
                    <div className={styles.strategyBox}>
                      <div>
                        <div className={styles.strategyBlockLabel}>
                          Plano de Tráfego — {activePlan.planoTrafego.verbaLabel}
                        </div>
                        <p>{activePlan.planoTrafego.estrategia}</p>
                      </div>
                      <div>
                        <div className={styles.strategyBlockLabel}>Segmentação Local</div>
                        <p>{activePlan.planoTrafego.segmentacao}</p>
                      </div>
                      <div className={styles.contentGrid} style={{ marginBottom: 0 }}>
                        {activePlan.planoTrafego.campanhas.map((camp, idx) => (
                          <div key={idx} className={styles.contentCard}>
                            <span className="section-label">{camp.orcamentoSugerido}</span>
                            <h4 style={{ fontSize: "1rem" }}>{camp.nome}</h4>
                            <p style={{ fontSize: "0.85rem" }}>
                              <strong>Objetivo:</strong> {camp.objetivo}
                            </p>
                            <p style={{ fontSize: "0.85rem" }}>
                              <strong>Criativo:</strong> {camp.criativo}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <h3 style={{ marginBottom: 14 }}>Checklist de Prontidão</h3>
                    <div className={styles.checklistGrid}>
                      {activePlan.checklistProntidao.map((grupo) => (
                        <div key={grupo.categoria} className={styles.card}>
                          <span className="section-label">{grupo.categoria}</span>
                          <div style={{ marginTop: 14 }}>
                            {grupo.itens.map((item, idx) => {
                              const key = `${grupo.categoria}-${idx}`;
                              return (
                                <label key={key} className={styles.checklistItem}>
                                  <input
                                    type="checkbox"
                                    checked={Boolean(checkedItems[key])}
                                    onChange={() =>
                                      setCheckedItems((prev) => ({
                                        ...prev,
                                        [key]: !prev[key],
                                      }))
                                    }
                                    style={{ marginTop: 4, accentColor: "#B8962E" }}
                                  />
                                  <span
                                    style={{
                                      textDecoration: checkedItems[key] ? "line-through" : "none",
                                      opacity: checkedItems[key] ? 0.65 : 1,
                                    }}
                                  >
                                    {item}
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className={styles.card}>
                      <div
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                          marginBottom: 16,
                        }}
                      >
                        <div>
                          <span className="section-label">
                            Indicadores & Diário de Bordo do 1º Mês
                          </span>
                          <h3 style={{ margin: "6px 0 4px" }}>
                            Metas do Funil & Ritmo Diário
                          </h3>
                          <p style={{ fontSize: "0.86rem", color: "var(--graphite-600)" }}>
                            Desdobramento da sua meta mensal em ritmo semanal e diário para
                            acompanhar no Diário de Bordo do 1º ao 30º dia (no PDF).
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={handleDownloadPdf}
                          disabled={exportingPdf}
                          className={styles.goldBtn}
                        >
                          {exportingPdf
                            ? "Gerando PDF..."
                            : "Baixar Plano + Diário 30 Dias (PDF)"}
                        </button>
                      </div>

                      {(() => {
                        const metaSessoes = activePlan.resumoExecutivo.metaSessoesMes1;
                        const metaLeads = Math.max(30, Math.round(metaSessoes * 2.5));
                        const metaLeadsDia = Math.max(2, Math.ceil(metaLeads / 22));
                        const metaAval = Math.max(metaSessoes, Math.ceil(metaSessoes / 0.6));
                        return (
                          <>
                            <div className={styles.kpiGrid} style={{ marginBottom: 18 }}>
                              <div className={styles.kpiCard}>
                                <div className={styles.kpiLabel}>Captação (Leads)</div>
                                <div className={styles.kpiValue}>{metaLeads} / mês</div>
                                <div className={styles.kpiSub}>
                                  ~{metaLeadsDia}/dia útil • {Math.ceil(metaLeads / 4)}/sem
                                </div>
                              </div>
                              <div className={styles.kpiCard}>
                                <div className={styles.kpiLabel}>Avaliações</div>
                                <div className={styles.kpiValue}>{metaAval} / mês</div>
                                <div className={styles.kpiSub}>
                                  ~{Math.ceil(metaAval / 4)}/sem (≥ 40% dos leads)
                                </div>
                              </div>
                              <div className={styles.kpiCard}>
                                <div className={styles.kpiLabel}>Sessões / Vendas</div>
                                <div className={styles.kpiValue}>{metaSessoes} / mês</div>
                                <div className={styles.kpiSub}>
                                  ~{Math.ceil(metaSessoes / 4)}/semana
                                </div>
                              </div>
                              <div className={`${styles.kpiCard} ${styles.kpiCardDark}`}>
                                <div className={styles.kpiLabel}>Faturamento Alvo</div>
                                <div className={styles.kpiValue}>
                                  {formatBRL(activePlan.resumoExecutivo.metaFaturamentoMes1, 0)}
                                </div>
                                <div className={styles.kpiSub}>
                                  Alvo:{" "}
                                  {formatBRL(
                                    activePlan.resumoExecutivo.metaFaturamentoMes1 / 4,
                                    0
                                  )}
                                  /semana
                                </div>
                              </div>
                            </div>

                            <div className={styles.strategyBox} style={{ marginBottom: 18 }}>
                              <div className={styles.strategyBlockLabel}>
                                Marcos Semanais + Diário de Bordo (1º ao 30º Dia)
                              </div>
                              <p style={{ fontSize: "0.88rem" }}>
                                Ao baixar o PDF completo, você recebe a tabela impressa/editável do{" "}
                                <strong>1º ao 30º dia</strong> com campos para registrar diariamente
                                quantas clientes captou e quantas sessões fechou — por exemplo:{" "}
                                <em>
                                  &ldquo;Dia 1: Hoje captei 12 interessadas de {metaLeads} (meta do
                                  mês) e fechei 2 sessões de {metaSessoes}&rdquo;
                                </em>
                                . A cada 7 dias, confira o acumulado:
                              </p>
                              <div className={styles.kpiGrid} style={{ marginBottom: 0 }}>
                                {[
                                  { label: "Semana 1 (D1–D7)", pct: 0.25 },
                                  { label: "Semana 2 (D8–D14)", pct: 0.5 },
                                  { label: "Semana 3 (D15–D21)", pct: 0.75 },
                                  { label: "Semana 4 (D22–D30)", pct: 1 },
                                ].map((wk) => (
                                  <div
                                    key={wk.label}
                                    className={styles.kpiCard}
                                    style={{ background: "var(--off-white)" }}
                                  >
                                    <div className={styles.kpiLabel}>{wk.label}</div>
                                    <div
                                      style={{
                                        fontWeight: 700,
                                        color: "var(--black-deep)",
                                        marginTop: 6,
                                        fontSize: "0.92rem",
                                      }}
                                    >
                                      {Math.round(metaLeads * wk.pct)} leads •{" "}
                                      {Math.round(metaSessoes * wk.pct)} sessões
                                    </div>
                                    <div className={styles.kpiSub}>
                                      {Math.round(wk.pct * 100)}% da meta do mês
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          </>
                        );
                      })()}

                      <div className={styles.tableWrap}>
                        <table className={styles.table}>
                          <thead>
                            <tr>
                              <th>Indicador</th>
                              <th>Meta Mensal & Ritmo</th>
                              <th>Como acompanhar</th>
                              <th>Se ficar abaixo da meta</th>
                            </tr>
                          </thead>
                          <tbody>
                            {activePlan.kpisAcompanhamento.map((kpi) => (
                              <tr key={kpi.metrica}>
                                <td>
                                  {kpi.etapaFunil && (
                                    <div
                                      style={{
                                        fontSize: "0.7rem",
                                        fontWeight: 700,
                                        textTransform: "uppercase",
                                        color: "var(--gold-muted)",
                                      }}
                                    >
                                      {kpi.etapaFunil}
                                    </div>
                                  )}
                                  <strong>{kpi.metrica}</strong>
                                </td>
                                <td>
                                  <div style={{ color: "var(--gold-muted)", fontWeight: 700 }}>
                                    {kpi.metaSugerida}
                                  </div>
                                  {(kpi.ritmoDiario || kpi.ritmoSemanal) && (
                                    <div
                                      style={{
                                        fontSize: "0.76rem",
                                        color: "var(--graphite-600)",
                                        marginTop: 2,
                                      }}
                                    >
                                      {[kpi.ritmoDiario, kpi.ritmoSemanal]
                                        .filter(Boolean)
                                        .join(" • ")}
                                    </div>
                                  )}
                                </td>
                                <td>{kpi.comoMedir}</td>
                                <td style={{ fontSize: "0.82rem", color: "var(--graphite-600)" }}>
                                  {kpi.acaoSeAbaixo || "Reforçar follow-up e oferta VIP."}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
