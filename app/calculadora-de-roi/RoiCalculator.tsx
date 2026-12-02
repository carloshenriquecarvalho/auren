"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { produtos } from "@/app/lib/produtos";
import {
  calculateRoi,
  computeParcelaAutomatica,
  formatBRL,
  formatIsoDateBR,
  formatPercent,
  getTodayIsoDate,
  RoiInputs,
} from "@/app/lib/roi";
import { generateRoiPdf } from "@/app/lib/roiPdf";
import styles from "./calculadora-de-roi.module.css";

const DEFAULT_INPUTS: RoiInputs = {
  clienteNome: "",
  vendedorNome: "",
  dataSimulacao: "",
  equipamentoSlug: produtos[0]?.slug ?? "custom",
  equipamentoNome: produtos[0]?.nome ?? "Equipamento AUREN",
  valorEquipamento: 160000,
  valorEntrada: 0,
  numeroParcelas: 36,
  valorParcela: computeParcelaAutomatica(160000, 0, 36),
  parcelaManual: false,
  valorSessao: 650,
  custoPorSessao: 40,
  sessoesPorMes: 24,
  custoFixoMensal: 0,
};

const PARCELA_PRESETS = [12, 24, 36, 48, 60];

function parseNumericInput(raw: string): number {
  const normalized = raw.replace(/\./g, "").replace(",", ".").replace(/[^0-9.]/g, "");
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export default function RoiCalculator() {
  const [inputs, setInputs] = useState<RoiInputs>(DEFAULT_INPUTS);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFeedback, setExportFeedback] = useState<string | null>(null);
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  useEffect(() => {
    const today = getTodayIsoDate();
    const params = new URLSearchParams(window.location.search);
    const equipParam = params.get("equipamento");
    const matched = equipParam ? produtos.find((p) => p.slug === equipParam) : undefined;

    const timer = window.setTimeout(() => {
      setInputs((prev) => ({
        ...prev,
        dataSimulacao: prev.dataSimulacao || today,
        ...(matched
          ? {
              equipamentoSlug: matched.slug,
              equipamentoNome: matched.nome,
            }
          : {}),
      }));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const selectedProduto = useMemo(
    () => produtos.find((p) => p.slug === inputs.equipamentoSlug),
    [inputs.equipamentoSlug]
  );

  const result = useMemo(() => calculateRoi(inputs), [inputs]);

  const handleEquipamentoChange = (slug: string) => {
    if (slug === "custom") {
      setInputs((prev) => ({
        ...prev,
        equipamentoSlug: "custom",
        equipamentoNome: prev.equipamentoSlug === "custom" ? prev.equipamentoNome : "Equipamento Personalizado",
      }));
      return;
    }
    const found = produtos.find((p) => p.slug === slug);
    if (found) {
      setInputs((prev) => ({
        ...prev,
        equipamentoSlug: found.slug,
        equipamentoNome: found.nome,
      }));
    }
  };

  const updateFinancing = (patch: Partial<RoiInputs>) => {
    setInputs((prev) => {
      const next = { ...prev, ...patch };
      if (!next.parcelaManual) {
        next.valorParcela = computeParcelaAutomatica(
          next.valorEquipamento,
          next.valorEntrada,
          next.numeroParcelas
        );
      }
      return next;
    });
  };

  const toggleParcelaModo = (manual: boolean) => {
    setInputs((prev) => ({
      ...prev,
      parcelaManual: manual,
      valorParcela: manual
        ? prev.valorParcela
        : computeParcelaAutomatica(prev.valorEquipamento, prev.valorEntrada, prev.numeroParcelas),
    }));
  };

  const handleReset = () => {
    setInputs({
      ...DEFAULT_INPUTS,
      dataSimulacao: getTodayIsoDate(),
    });
    setExportFeedback(null);
  };

  const handleExportPdf = async () => {
    if (isExporting) return;
    setIsExporting(true);
    setExportFeedback(null);
    try {
      await generateRoiPdf(inputs, result);
      setExportFeedback("PDF gerado e baixado com sucesso.");
    } catch {
      setExportFeedback("Não foi possível gerar o PDF. Tente novamente.");
    } finally {
      setIsExporting(false);
    }
  };

  // Chart points: up to 12 balanced milestones
  const chartPoints = useMemo(() => {
    const horizonMax = Math.min(
      result.fluxoMensal.length,
      Math.max(12, Math.min(inputs.numeroParcelas, 36), (result.mesesPaybackArredondado ?? 12) + 2)
    );
    const slice = result.fluxoMensal.slice(0, horizonMax);
    const step = Math.max(1, Math.ceil(slice.length / 12));
    return slice.filter((_, idx) => idx % step === 0 || idx === slice.length - 1).slice(0, 12);
  }, [result.fluxoMensal, result.mesesPaybackArredondado, inputs.numeroParcelas]);

  const maxChartValue = useMemo(() => {
    return Math.max(
      result.investimentoTotalReal * 1.1,
      ...chartPoints.map((p) => p.retornoOperacionalAcumulado),
      1
    );
  }, [chartPoints, result.investimentoTotalReal]);

  const targetPercentY =
    result.investimentoTotalReal > 0
      ? Math.min(96, Math.max(4, (result.investimentoTotalReal / maxChartValue) * 100))
      : 0;

  const sessoesSemana = (inputs.sessoesPorMes / 4.33).toFixed(1).replace(".", ",");
  const sessoesDiaUtil = (inputs.sessoesPorMes / 22).toFixed(1).replace(".", ",");

  const whatsappSummary = encodeURIComponent(
    `Olá! Realizei uma simulação na Calculadora de ROI AUREN para ${inputs.equipamentoNome}:\n` +
      `• Parcela: ${inputs.numeroParcelas}x de ${formatBRL(result.valorParcelaEfetiva)}\n` +
      `• Valor por sessão: ${formatBRL(inputs.valorSessao)}\n` +
      `• ROI sobre a parcela: ${
        result.roiSobreParcelaPercent !== null ? formatPercent(result.roiSobreParcelaPercent, 0) : "À vista"
      }\n` +
      `• Payback estimado: ${
        result.mesesPaybackArredondado !== null ? `${result.mesesPaybackArredondado} meses` : "A definir"
      }\n` +
      `Gostaria de conversar com um consultor.`
  );

  return (
    <section className={styles.workspace} aria-label="Calculadora de Retorno sobre Investimento">
      <div className={styles.container}>
        <div className={styles.grid}>
          {/* LEFT COLUMN: INPUTS */}
          <motion.div
            className={styles.formColumn}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Card 1: Identificação */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <span className={styles.stepBadge}>01</span>
                <div>
                  <h2 className={styles.panelTitle}>Identificação da Proposta</h2>
                  <p className={styles.panelSub}>
                    Estes dados personalizam o relatório em PDF com a marca AUREN.
                  </p>
                </div>
              </div>

              <div className={styles.fieldsGrid}>
                <div className={styles.field}>
                  <label htmlFor="roi-cliente" className={styles.label}>
                    Nome do Cliente / Clínica
                  </label>
                  <input
                    id="roi-cliente"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: Clínica Lumina — Dra. Marina"
                    value={inputs.clienteNome}
                    onChange={(e) => setInputs((p) => ({ ...p, clienteNome: e.target.value }))}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="roi-vendedor" className={styles.label}>
                    Nome do Vendedor / Consultor
                  </label>
                  <input
                    id="roi-vendedor"
                    type="text"
                    className={styles.input}
                    placeholder="Ex: Carlos Eduardo"
                    value={inputs.vendedorNome}
                    onChange={(e) => setInputs((p) => ({ ...p, vendedorNome: e.target.value }))}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="roi-data" className={styles.label}>
                    Data da Simulação
                  </label>
                  <input
                    id="roi-data"
                    type="date"
                    className={styles.input}
                    value={inputs.dataSimulacao}
                    onChange={(e) => setInputs((p) => ({ ...p, dataSimulacao: e.target.value }))}
                  />
                </div>

                <div className={styles.field}>
                  <label htmlFor="roi-equipamento" className={styles.label}>
                    Equipamento / Tecnologia
                  </label>
                  <select
                    id="roi-equipamento"
                    className={styles.select}
                    value={inputs.equipamentoSlug}
                    onChange={(e) => handleEquipamentoChange(e.target.value)}
                  >
                    <optgroup label="Portfólio Medical San — AUREN">
                      {produtos.map((p) => (
                        <option key={p.slug} value={p.slug}>
                          {p.nome} — {p.tag}
                        </option>
                      ))}
                    </optgroup>
                    <option value="custom">Outro equipamento / Personalizado</option>
                  </select>
                </div>
              </div>

              {inputs.equipamentoSlug === "custom" ? (
                <div className={styles.field} style={{ marginTop: "var(--space-2)" }}>
                  <label htmlFor="roi-equipamento-custom" className={styles.label}>
                    Nome do Equipamento Personalizado
                  </label>
                  <input
                    id="roi-equipamento-custom"
                    type="text"
                    className={styles.input}
                    value={inputs.equipamentoNome}
                    onChange={(e) => setInputs((p) => ({ ...p, equipamentoNome: e.target.value }))}
                    placeholder="Digite o nome da tecnologia"
                  />
                </div>
              ) : selectedProduto ? (
                <div className={styles.productPreview}>
                  <div className={styles.productThumb}>
                    <Image
                      src={selectedProduto.imagem}
                      alt={selectedProduto.nome}
                      width={56}
                      height={56}
                      style={{ objectFit: "cover", width: "100%", height: "100%" }}
                    />
                  </div>
                  <div className={styles.productMeta}>
                    <span className={styles.productTag}>
                      {selectedProduto.marca} • {selectedProduto.badge}
                    </span>
                    <strong className={styles.productName}>{selectedProduto.nome}</strong>
                    <span className={styles.productDesc}>{selectedProduto.tag}</span>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Card 2: Investimento e Parcela */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <span className={styles.stepBadge}>02</span>
                <div>
                  <h2 className={styles.panelTitle}>Investimento & Parcelamento</h2>
                  <p className={styles.panelSub}>
                    Informe o valor da tecnologia ou ajuste diretamente o valor da parcela mensal.
                  </p>
                </div>
              </div>

              <div className={styles.fieldsGrid}>
                <div className={styles.field}>
                  <label htmlFor="roi-valor-equip" className={styles.label}>
                    Valor do Equipamento (R$)
                  </label>
                  <div className={styles.inputPrefixWrap}>
                    <span className={styles.prefix}>R$</span>
                    <input
                      id="roi-valor-equip"
                      type="number"
                      min={0}
                      step={1000}
                      className={`${styles.input} ${styles.inputWithPrefix}`}
                      value={inputs.valorEquipamento || ""}
                      onChange={(e) =>
                        updateFinancing({ valorEquipamento: parseNumericInput(e.target.value) })
                      }
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="roi-entrada" className={styles.label}>
                    Entrada Inicial (R$)
                  </label>
                  <div className={styles.inputPrefixWrap}>
                    <span className={styles.prefix}>R$</span>
                    <input
                      id="roi-entrada"
                      type="number"
                      min={0}
                      step={1000}
                      className={`${styles.input} ${styles.inputWithPrefix}`}
                      value={inputs.valorEntrada || ""}
                      placeholder="0"
                      onChange={(e) =>
                        updateFinancing({ valorEntrada: parseNumericInput(e.target.value) })
                      }
                    />
                  </div>
                </div>
              </div>

              {/* Parcelas slider + chips */}
              <div className={styles.sliderField}>
                <div className={styles.sliderTop}>
                  <label htmlFor="roi-parcelas" className={styles.label}>
                    Quantidade de Parcelas
                  </label>
                  <span className={styles.sliderValue}>{inputs.numeroParcelas}x meses</span>
                </div>
                <input
                  id="roi-parcelas"
                  type="range"
                  min={1}
                  max={72}
                  step={1}
                  className={styles.range}
                  value={inputs.numeroParcelas}
                  onChange={(e) =>
                    updateFinancing({ numeroParcelas: Math.max(1, Number(e.target.value)) })
                  }
                />
                <div className={styles.presetRow} role="group" aria-label="Atalhos de parcelamento">
                  {PARCELA_PRESETS.map((n) => (
                    <button
                      key={n}
                      type="button"
                      className={`${styles.presetBtn} ${
                        inputs.numeroParcelas === n ? styles.presetBtnActive : ""
                      }`}
                      onClick={() => updateFinancing({ numeroParcelas: n })}
                    >
                      {n}x
                    </button>
                  ))}
                </div>
              </div>

              {/* Valor da Parcela (Auto vs Manual) */}
              <div className={styles.parcelaBox}>
                <div className={styles.parcelaHeader}>
                  <label htmlFor="roi-parcela-valor" className={styles.label}>
                    Valor da Parcela Mensal (R$)
                  </label>
                  <div className={styles.modeSwitch} role="group" aria-label="Modo da parcela">
                    <button
                      type="button"
                      className={`${styles.modeBtn} ${!inputs.parcelaManual ? styles.modeBtnActive : ""}`}
                      onClick={() => toggleParcelaModo(false)}
                    >
                      Automática
                    </button>
                    <button
                      type="button"
                      className={`${styles.modeBtn} ${inputs.parcelaManual ? styles.modeBtnActive : ""}`}
                      onClick={() => toggleParcelaModo(true)}
                    >
                      Manual
                    </button>
                  </div>
                </div>

                <div className={styles.inputPrefixWrap}>
                  <span className={styles.prefix}>R$</span>
                  <input
                    id="roi-parcela-valor"
                    type="number"
                    min={0}
                    step={100}
                    readOnly={!inputs.parcelaManual}
                    className={`${styles.input} ${styles.inputWithPrefix} ${
                      !inputs.parcelaManual ? styles.inputReadonly : ""
                    }`}
                    value={inputs.parcelaManual ? inputs.valorParcela || "" : result.valorParcelaEfetiva}
                    onChange={(e) =>
                      setInputs((p) => ({
                        ...p,
                        parcelaManual: true,
                        valorParcela: parseNumericInput(e.target.value),
                      }))
                    }
                  />
                </div>
                <p className={styles.helperText}>
                  {inputs.parcelaManual
                    ? `Investimento total com juros/parcelamento: ${formatBRL(result.investimentoTotalReal)}`
                    : "Calculada automaticamente: (Valor do Equipamento − Entrada) ÷ Parcelas."}
                </p>
              </div>
            </div>

            {/* Card 3: Operação e Valor por Sessão */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <span className={styles.stepBadge}>03</span>
                <div>
                  <h2 className={styles.panelTitle}>Valor por Sessão & Demanda</h2>
                  <p className={styles.panelSub}>
                    Simule o ticket médio dos procedimentos e a rotina de atendimentos da clínica.
                  </p>
                </div>
              </div>

              <div className={styles.fieldsGrid}>
                <div className={styles.field}>
                  <label htmlFor="roi-valor-sessao" className={styles.label}>
                    Valor Cobrado por Sessão (R$)
                  </label>
                  <div className={styles.inputPrefixWrap}>
                    <span className={styles.prefix}>R$</span>
                    <input
                      id="roi-valor-sessao"
                      type="number"
                      min={0}
                      step={50}
                      className={`${styles.input} ${styles.inputWithPrefix}`}
                      value={inputs.valorSessao || ""}
                      onChange={(e) =>
                        setInputs((p) => ({ ...p, valorSessao: parseNumericInput(e.target.value) }))
                      }
                    />
                  </div>
                </div>

                <div className={styles.field}>
                  <label htmlFor="roi-custo-sessao" className={styles.label}>
                    Insumo / Custo por Sessão (R$)
                  </label>
                  <div className={styles.inputPrefixWrap}>
                    <span className={styles.prefix}>R$</span>
                    <input
                      id="roi-custo-sessao"
                      type="number"
                      min={0}
                      step={10}
                      className={`${styles.input} ${styles.inputWithPrefix}`}
                      value={inputs.custoPorSessao || ""}
                      placeholder="0"
                      onChange={(e) =>
                        setInputs((p) => ({ ...p, custoPorSessao: parseNumericInput(e.target.value) }))
                      }
                    />
                  </div>
                </div>
              </div>

              <div className={styles.sliderField}>
                <div className={styles.sliderTop}>
                  <label htmlFor="roi-sessoes-mes" className={styles.label}>
                    Sessões Realizadas por Mês
                  </label>
                  <span className={styles.sliderValue}>{inputs.sessoesPorMes} sessões/mês</span>
                </div>
                <input
                  id="roi-sessoes-mes"
                  type="range"
                  min={1}
                  max={160}
                  step={1}
                  className={styles.range}
                  value={inputs.sessoesPorMes}
                  onChange={(e) =>
                    setInputs((p) => ({ ...p, sessoesPorMes: Math.max(0, Number(e.target.value)) }))
                  }
                />
                <div className={styles.sliderFoot}>
                  <span className={styles.helperText}>
                    Equivale a ~{sessoesSemana} sessões/semana (~{sessoesDiaUtil} por dia útil)
                  </span>
                  <input
                    aria-label="Número exato de sessões por mês"
                    type="number"
                    min={0}
                    max={500}
                    className={styles.miniNumberInput}
                    value={inputs.sessoesPorMes || ""}
                    onChange={(e) =>
                      setInputs((p) => ({
                        ...p,
                        sessoesPorMes: Math.max(0, Math.round(parseNumericInput(e.target.value))),
                      }))
                    }
                  />
                </div>
              </div>

              <div className={styles.field}>
                <label htmlFor="roi-custo-fixo" className={styles.label}>
                  Custos Fixos Mensais Adicionais (opcional)
                </label>
                <div className={styles.inputPrefixWrap}>
                  <span className={styles.prefix}>R$</span>
                  <input
                    id="roi-custo-fixo"
                    type="number"
                    min={0}
                    step={100}
                    className={`${styles.input} ${styles.inputWithPrefix}`}
                    value={inputs.custoFixoMensal || ""}
                    placeholder="0"
                    onChange={(e) =>
                      setInputs((p) => ({ ...p, custoFixoMensal: parseNumericInput(e.target.value) }))
                    }
                  />
                </div>
                <p className={styles.helperText}>
                  Manutenção preventiva, marketing dedicado ou despesas operacionais extras.
                </p>
              </div>
            </div>

            <div className={styles.secondaryActions}>
              <button type="button" className={styles.resetBtn} onClick={handleReset}>
                Restaurar simulação padrão
              </button>
            </div>
          </motion.div>

          {/* RIGHT COLUMN: LIVE RESULTS + CHART + PDF */}
          <motion.aside
            className={styles.resultsColumn}
            aria-label="Resultados da simulação de ROI"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            {/* Primary ROI Hero Card */}
            <div className={styles.heroCard}>
              <div className={styles.heroCardTop}>
                <span className={styles.heroCardLabel}>ROI sobre a Parcela Mensal</span>
                <span
                  className={`${styles.statusPill} ${
                    result.parcelaSePagaSozinha ? styles.statusPositive : styles.statusWarning
                  }`}
                >
                  {result.valorParcelaEfetiva === 0
                    ? "Pagamento à vista"
                    : result.parcelaSePagaSozinha
                    ? "Parcela se paga com sobra"
                    : "Abaixo do ponto de equilíbrio"}
                </span>
              </div>

              <div className={styles.heroMetricRow}>
                <span
                  className={`${styles.heroMetric} ${
                    result.roiSobreParcelaPercent !== null && result.roiSobreParcelaPercent < 0
                      ? styles.heroMetricDanger
                      : ""
                  }`}
                >
                  {result.roiSobreParcelaPercent !== null
                    ? formatPercent(result.roiSobreParcelaPercent, 0)
                    : "—"}
                </span>
                {result.multiplicadorParcela !== null && (
                  <span className={styles.heroMultiplier}>
                    {result.multiplicadorParcela.toFixed(1).replace(".", ",")}× o valor da parcela
                  </span>
                )}
              </div>

              <div className={styles.heroSplit}>
                <div>
                  <span className={styles.heroSplitLabel}>Receita Operacional / mês</span>
                  <strong className={styles.heroSplitValue}>
                    {formatBRL(result.receitaOperacionalMensal)}
                  </strong>
                </div>
                <div>
                  <span className={styles.heroSplitLabel}>Parcela Mensal</span>
                  <strong className={styles.heroSplitValue}>
                    {formatBRL(result.valorParcelaEfetiva)}
                  </strong>
                </div>
                <div>
                  <span className={styles.heroSplitLabel}>Lucro Líquido / mês</span>
                  <strong
                    className={`${styles.heroSplitValue} ${
                      result.lucroLiquidoMensalComParcela >= 0
                        ? styles.heroSplitGold
                        : styles.heroSplitDanger
                    }`}
                  >
                    {formatBRL(result.lucroLiquidoMensalComParcela)}
                  </strong>
                </div>
              </div>
            </div>

            {/* 4 Key KPI Cards */}
            <div className={styles.kpiGrid}>
              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>Valor por Sessão</span>
                <strong className={styles.kpiValue}>{formatBRL(inputs.valorSessao)}</strong>
                <span className={styles.kpiHint}>
                  Margem líquida: {formatBRL(result.margemPorSessao)}/sessão
                </span>
              </div>

              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>Para Pagar a Parcela</span>
                <strong className={styles.kpiValue}>
                  {result.sessoesParaPagarParcela !== null
                    ? `${result.sessoesParaPagarParcela} ${
                        result.sessoesParaPagarParcela === 1 ? "sessão" : "sessões"
                      }/mês`
                    : "Inviável"}
                </strong>
                <span className={styles.kpiHint}>
                  {result.sessoesParaPagarParcela !== null
                    ? `Meta atual: ${inputs.sessoesPorMes} sessões/mês`
                    : "Margem por sessão precisa ser positiva"}
                </span>
              </div>

              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>Equipamento se Paga em</span>
                <strong className={styles.kpiValue}>
                  {result.mesesPaybackArredondado !== null
                    ? `${result.mesesPaybackArredondado} ${
                        result.mesesPaybackArredondado === 1 ? "mês" : "meses"
                      }`
                    : "Ajustar meta"}
                </strong>
                <span className={styles.kpiHint}>
                  {result.dataPaybackEstimada
                    ? `Previsto: ${result.dataPaybackEstimada} (${result.sessoesTotaisPayback ?? 0} sessões)`
                    : "Aumente sessões ou ticket médio"}
                </span>
              </div>

              <div className={styles.kpiCard}>
                <span className={styles.kpiLabel}>Após Quitar Parcelas</span>
                <strong className={styles.kpiValue}>
                  {formatBRL(result.lucroLiquidoMensalPosQuitacao)}
                </strong>
                <span className={styles.kpiHint}>
                  Quitação em {result.dataQuitacaoParcelas} ({inputs.numeroParcelas}x)
                </span>
              </div>
            </div>

            {/* Chart Card: Evolução do Retorno */}
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <div>
                  <span className={styles.chartLabel}>Evolução do Retorno</span>
                  <h3 className={styles.chartTitle}>Quando o equipamento termina de se pagar</h3>
                </div>
                <span className={styles.chartTargetBadge}>
                  Meta: {formatBRL(result.investimentoTotalReal, 0)}
                </span>
              </div>

              <div className={styles.chartArea} role="img" aria-label="Gráfico de retorno operacional acumulado">
                {result.investimentoTotalReal > 0 && targetPercentY > 0 && targetPercentY < 98 && (
                  <div
                    className={styles.targetLine}
                    style={{ bottom: `${targetPercentY}%` }}
                  >
                    <span className={styles.targetLineLabel}>100% do investimento</span>
                  </div>
                )}

                <div className={styles.barsRow}>
                  {chartPoints.map((pt) => {
                    const hPercent = Math.max(
                      3,
                      Math.min(100, (Math.max(0, pt.retornoOperacionalAcumulado) / maxChartValue) * 100)
                    );
                    const paidOff =
                      result.investimentoTotalReal > 0 &&
                      pt.retornoOperacionalAcumulado >= result.investimentoTotalReal;

                    return (
                      <div
                        key={pt.mes}
                        className={styles.barCol}
                        onMouseEnter={() => setHoveredBar(pt.mes)}
                        onMouseLeave={() => setHoveredBar(null)}
                      >
                        {hoveredBar === pt.mes && (
                          <div className={styles.barTooltip}>
                            <strong>Mês {pt.mes} ({pt.label})</strong>
                            <span>Retorno: {formatBRL(pt.retornoOperacionalAcumulado, 0)}</span>
                          </div>
                        )}
                        <div className={styles.barTrack}>
                          <div
                            className={`${styles.barFill} ${paidOff ? styles.barFillGold : ""}`}
                            style={{ height: `${hPercent}%` }}
                          />
                        </div>
                        <span className={styles.barLabel}>M{pt.mes}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className={styles.chartSummary}>
                <div className={styles.summaryItem}>
                  <span>Faturamento Ano 1</span>
                  <strong>{formatBRL(result.faturamentoAnual, 0)}</strong>
                </div>
                <div className={styles.summaryItem}>
                  <span>Retornado em 12 meses</span>
                  <strong>{result.percentualPagoEm12Meses.toFixed(0)}%</strong>
                </div>
                <div className={styles.summaryItem}>
                  <span>Investimento Total</span>
                  <strong>{formatBRL(result.investimentoTotalReal, 0)}</strong>
                </div>
              </div>
            </div>

            {/* PDF Export Card */}
            <div className={styles.pdfCard}>
              <div className={styles.pdfPreviewTop}>
                <div className={styles.pdfBrand}>
                  <Image
                    src="/logo-principal.png"
                    alt="AUREN Equipamentos Médicos"
                    width={140}
                    height={79}
                    className={styles.pdfLogo}
                  />
                </div>
                <div className={styles.pdfMeta}>
                  <span className={styles.pdfTag}>Relatório Executivo A4</span>
                  <p className={styles.pdfMetaLine}>
                    <strong>Cliente:</strong> {inputs.clienteNome.trim() || "A informar"}
                  </p>
                  <p className={styles.pdfMetaLine}>
                    <strong>Consultor:</strong> {inputs.vendedorNome.trim() || "Consultor AUREN"}
                    {" • "}
                    <strong>Data:</strong> {formatIsoDateBR(inputs.dataSimulacao) || "Hoje"}
                  </p>
                </div>
              </div>

              <div className={styles.pdfActions}>
                <button
                  type="button"
                  id="roi-export-pdf-btn"
                  className={styles.pdfBtn}
                  onClick={handleExportPdf}
                  disabled={isExporting}
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <polyline points="9 15 12 18 15 15" />
                  </svg>
                  {isExporting ? "Gerando PDF..." : "Gerar PDF da Simulação"}
                </button>

                <a
                  href={`https://wa.me/556193322477?text=${whatsappSummary}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.waBtn}
                  id="roi-whatsapp-btn"
                >
                  Compartilhar no WhatsApp
                </a>
              </div>

              {exportFeedback && (
                <p className={styles.exportFeedback} role="status">
                  {exportFeedback}
                </p>
              )}
            </div>
          </motion.aside>
        </div>
      </div>
    </section>
  );
}
