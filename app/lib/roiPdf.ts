import { jsPDF } from "jspdf";
import {
  formatBRL,
  formatIsoDateBR,
  formatPercent,
  RoiInputs,
  RoiResult,
} from "./roi";

async function loadImageAsDataUrl(src: string): Promise<{
  dataUrl: string;
  width: number;
  height: number;
} | null> {
  try {
    const response = await fetch(src);
    if (!response.ok) return null;
    const blob = await response.blob();

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(String(reader.result));
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });

    const dims = await new Promise<{ width: number; height: number }>((resolve) => {
      const img = new Image();
      img.onload = () => resolve({ width: img.naturalWidth || 1672, height: img.naturalHeight || 941 });
      img.onerror = () => resolve({ width: 1672, height: 941 });
      img.src = dataUrl;
    });

    return { dataUrl, ...dims };
  } catch {
    return null;
  }
}

function sanitizeFileName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .toLowerCase();
}

export async function generateRoiPdf(inputs: RoiInputs, result: RoiResult): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = 210;
  const pageH = 297;
  const marginX = 15;
  const contentW = pageW - marginX * 2; // 180mm

  // Palette AUREN
  const GOLD: [number, number, number] = [184, 150, 46];
  const GOLD_LIGHT: [number, number, number] = [212, 175, 90];
  const GOLD_MUTED: [number, number, number] = [140, 112, 34];
  const OFF_WHITE: [number, number, number] = [247, 245, 240];
  const GRAPHITE_50: [number, number, number] = [242, 240, 235];
  const GRAPHITE_100: [number, number, number] = [228, 225, 219];
  const GRAPHITE_400: [number, number, number] = [138, 135, 128];
  const GRAPHITE_600: [number, number, number] = [92, 90, 85];
  const GRAPHITE_700: [number, number, number] = [61, 59, 56];
  const BLACK_DEEP: [number, number, number] = [17, 16, 16];
  const WHITE: [number, number, number] = [255, 255, 255];
  const DANGER: [number, number, number] = [168, 56, 56];

  // 1. Header Band
  doc.setFillColor(...OFF_WHITE);
  doc.rect(0, 0, pageW, 42, "F");

  // Top gold accent bar
  doc.setFillColor(...GOLD);
  doc.rect(0, 0, pageW, 1.8, "F");

  // Header bottom hairline
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.35);
  doc.line(0, 42, pageW, 42);

  // AUREN Logo
  const logo = await loadImageAsDataUrl("/logo-principal.png");
  if (logo) {
    const logoH = 24;
    const logoW = logoH * (logo.width / logo.height);
    doc.addImage(logo.dataUrl, "PNG", marginX, 9, logoW, logoH, undefined, "FAST");
  } else {
    doc.setFont("times", "bold");
    doc.setFontSize(22);
    doc.setTextColor(...GOLD);
    doc.text("AUREN", marginX, 22);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...GRAPHITE_600);
    doc.text("EQUIPAMENTOS MEDICOS", marginX, 28);
  }

  // Right Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD);
  doc.text("ESTUDO DE VIABILIDADE & ROI", pageW - marginX, 14, { align: "right" });

  doc.setFont("times", "normal");
  doc.setFontSize(18);
  doc.setTextColor(...BLACK_DEEP);
  doc.text("Simulação Financeira", pageW - marginX, 22, { align: "right" });

  const dataFormatada = formatIsoDateBR(inputs.dataSimulacao) || formatIsoDateBR(new Date().toISOString().slice(0, 10));
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(`Emissão: ${dataFormatada}`, pageW - marginX, 29, { align: "right" });

  // 2. Identification Card (Cliente, Vendedor, Equipamento)
  let y = 48;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, contentW, 22, 1.5, 1.5, "FD");

  // Left gold stripe
  doc.setFillColor(...GOLD);
  doc.rect(marginX, y, 1.4, 22, "F");

  const col1X = marginX + 6;
  const col2X = marginX + 66;
  const col3X = marginX + 124;

  // Cliente
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("CLIENTE / CLÍNICA", col1X, y + 7);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...BLACK_DEEP);
  const clienteTxt = doc.splitTextToSize(inputs.clienteNome.trim() || "Não informado", 54);
  doc.text(clienteTxt[0], col1X, y + 14);

  // Vendedor
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("CONSULTOR AUREN", col2X, y + 7);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.setTextColor(...GRAPHITE_700);
  const vendedorTxt = doc.splitTextToSize(inputs.vendedorNome.trim() || "Consultor AUREN", 52);
  doc.text(vendedorTxt[0], col2X, y + 14);

  // Tecnologia
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("TECNOLOGIA SIMULADA", col3X, y + 7);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.setTextColor(...BLACK_DEEP);
  const equipTxt = doc.splitTextToSize(inputs.equipamentoNome.trim() || "Equipamento AUREN", 52);
  doc.text(equipTxt[0], col3X, y + 14);

  // 3. Executive KPI Cards (4 columns)
  y = 76;
  const gap = 3.5;
  const cardW = (contentW - gap * 3) / 4; // 42.375mm
  const cardH = 34;

  // Card 1 (Featured Dark Card): ROI sobre a parcela
  doc.setFillColor(...BLACK_DEEP);
  doc.roundedRect(marginX, y, cardW, cardH, 1.5, 1.5, "F");
  doc.setFillColor(...GOLD);
  doc.rect(marginX, y, cardW, 1.2, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...GOLD_LIGHT);
  doc.text("ROI SOBRE A PARCELA", marginX + 4, y + 8);

  doc.setFont("times", "bold");
  doc.setFontSize(16);
  const roiStr =
    result.roiSobreParcelaPercent !== null
      ? formatPercent(result.roiSobreParcelaPercent, 0)
      : "À vista";
  doc.setTextColor(...(result.roiSobreParcelaPercent !== null && result.roiSobreParcelaPercent < 0 ? [240, 120, 120] as [number, number, number] : GOLD_LIGHT));
  doc.text(roiStr, marginX + 4, y + 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(210, 206, 198);
  const multStr =
    result.multiplicadorParcela !== null
      ? `Retorno de ${result.multiplicadorParcela.toFixed(1).replace(".", ",")}x a parcela`
      : "Pagamento integral";
  doc.text(multStr, marginX + 4, y + 27);

  // Card 2: Valor por Sessão
  const c2X = marginX + (cardW + gap) * 1;
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(c2X, y, cardW, cardH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("VALOR POR SESSÃO", c2X + 4, y + 8);

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(formatBRL(inputs.valorSessao), c2X + 4, y + 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(`Margem: ${formatBRL(result.margemPorSessao)}`, c2X + 4, y + 27);

  // Card 3: Sessões para pagar a parcela
  const c3X = marginX + (cardW + gap) * 2;
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(c3X, y, cardW, cardH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("PAGAR A PARCELA", c3X + 4, y + 8);

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...BLACK_DEEP);
  const eqSessoesStr =
    result.sessoesParaPagarParcela !== null
      ? `${result.sessoesParaPagarParcela} sessões/mês`
      : "Inviável";
  doc.text(eqSessoesStr, c3X + 4, y + 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(`Meta simulada: ${inputs.sessoesPorMes}/mês`, c3X + 4, y + 27);

  // Card 4: Payback (Quando termina de se pagar)
  const c4X = marginX + (cardW + gap) * 3;
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(c4X, y, cardW, cardH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("EQUIPAMENTO SE PAGA EM", c4X + 4, y + 8);

  doc.setFont("times", "bold");
  doc.setFontSize(14);
  doc.setTextColor(...(result.viavel ? BLACK_DEEP : DANGER));
  const paybackStr =
    result.mesesPaybackArredondado !== null
      ? `${result.mesesPaybackArredondado} ${result.mesesPaybackArredondado === 1 ? "mês" : "meses"}`
      : "Ajustar meta";
  doc.text(paybackStr, c4X + 4, y + 19);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(
    result.dataPaybackEstimada ? `Previsto: ${result.dataPaybackEstimada}` : "Receita insuficiente",
    c4X + 4,
    y + 27
  );

  // 4. Two-Column Breakdown Tables
  y = 117;
  const colW = (contentW - 6) / 2; // 87mm
  const boxH = 66;

  // Left: Estrutura de Investimento
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(marginX, y, colW, boxH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD);
  doc.text("ESTRUTURA DE INVESTIMENTO", marginX + 5, y + 8);
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.25);
  doc.line(marginX + 5, y + 10.5, marginX + colW - 5, y + 10.5);

  const invRows: [string, string, boolean?][] = [
    ["Valor base do equipamento", formatBRL(inputs.valorEquipamento)],
    ["Entrada inicial", formatBRL(inputs.valorEntrada)],
    ["Parcelamento", `${inputs.numeroParcelas}x de ${formatBRL(result.valorParcelaEfetiva)}`],
    ["Investimento total contratado", formatBRL(result.investimentoTotalReal), true],
    ["Quitação da última parcela", result.dataQuitacaoParcelas || "-"],
  ];

  let ry = y + 18;
  invRows.forEach(([label, val, bold], idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(...GRAPHITE_50);
      doc.rect(marginX + 4, ry - 4.2, colW - 8, 7.5, "F");
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(8.3);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(label, marginX + 5, ry);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...BLACK_DEEP);
    doc.text(val, marginX + colW - 5, ry, { align: "right" });
    ry += 9.2;
  });

  // Right: Projeção Operacional Mensal
  const rColX = marginX + colW + 6;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(rColX, y, colW, boxH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD);
  doc.text("PROJEÇÃO OPERACIONAL MENSAL", rColX + 5, y + 8);
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.25);
  doc.line(rColX + 5, y + 10.5, rColX + colW - 5, y + 10.5);

  const opRows: [string, string, boolean?, boolean?][] = [
    ["Volume mensal estimado", `${inputs.sessoesPorMes} sessões (${(inputs.sessoesPorMes / 4.33).toFixed(1).replace(".", ",")}/sem)`],
    ["Faturamento bruto mensal", formatBRL(result.faturamentoBrutoMensal)],
    ["Custos variáveis + fixos", formatBRL(result.custoVariavelMensal + inputs.custoFixoMensal)],
    ["Resultado operacional (antes parcela)", formatBRL(result.receitaOperacionalMensal), true],
    [
      "Lucro líquido (durante parcelas)",
      formatBRL(result.lucroLiquidoMensalComParcela),
      true,
      result.lucroLiquidoMensalComParcela < 0,
    ],
  ];

  ry = y + 18;
  opRows.forEach(([label, val, bold, isNeg], idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(...GRAPHITE_50);
      doc.rect(rColX + 4, ry - 4.2, colW - 8, 7.5, "F");
    }
    doc.setFont("helvetica", bold ? "bold" : "normal");
    doc.setFontSize(8.3);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(label, rColX + 5, ry);

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...(isNeg ? DANGER : BLACK_DEEP));
    doc.text(val, rColX + colW - 5, ry, { align: "right" });
    ry += 9.2;
  });

  // 5. Visual Cumulative Return Chart + Milestones
  y = 190;
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(marginX, y, contentW, 74, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD);
  doc.text("LINHA DO TEMPO DE RETORNO ACUMULADO", marginX + 5, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(
    `Retorno operacional acumulado frente ao investimento total (${formatBRL(result.investimentoTotalReal)})`,
    marginX + 5,
    y + 13
  );

  // Choose up to 12 evenly spaced points from fluxoMensal
  const horizonMax = Math.min(
    result.fluxoMensal.length,
    Math.max(12, Math.min(inputs.numeroParcelas, 36), (result.mesesPaybackArredondado || 12) + 2)
  );
  const slice = result.fluxoMensal.slice(0, horizonMax);
  const step = Math.max(1, Math.ceil(slice.length / 12));
  const points = slice.filter((_, idx) => idx % step === 0 || idx === slice.length - 1).slice(0, 12);

  const chartX = marginX + 8;
  const chartY = y + 18;
  const chartW = contentW - 16;
  const chartH = 32;

  const maxVal = Math.max(
    result.investimentoTotalReal * 1.1,
    ...points.map((p) => p.retornoOperacionalAcumulado),
    1
  );

  // Target line (Investimento Total)
  if (result.investimentoTotalReal > 0) {
    const targetRatio = Math.min(1, result.investimentoTotalReal / maxVal);
    const targetLineY = chartY + chartH - targetRatio * chartH;
    doc.setDrawColor(...GOLD_MUTED);
    doc.setLineWidth(0.3);
    doc.line(chartX, targetLineY, chartX + chartW, targetLineY);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.5);
    doc.setTextColor(...GOLD_MUTED);
    doc.text("Investimento 100% pago", chartX + chartW, targetLineY - 1.2, { align: "right" });
  }

  // Baseline
  doc.setDrawColor(...GRAPHITE_100);
  doc.setLineWidth(0.3);
  doc.line(chartX, chartY + chartH, chartX + chartW, chartY + chartH);

  // Bars
  if (points.length > 0) {
    const slotW = chartW / points.length;
    const barW = Math.min(10, slotW * 0.58);

    points.forEach((pt, idx) => {
      const val = Math.max(0, pt.retornoOperacionalAcumulado);
      const barH = Math.max(0.8, (val / maxVal) * chartH);
      const bx = chartX + idx * slotW + (slotW - barW) / 2;
      const by = chartY + chartH - barH;
      const reachedPayback =
        result.investimentoTotalReal > 0 && pt.retornoOperacionalAcumulado >= result.investimentoTotalReal;

      const barColor: [number, number, number] = reachedPayback ? GOLD : [175, 170, 160];
      doc.setFillColor(...barColor);
      doc.roundedRect(bx, by, barW, barH, 0.7, 0.7, "F");

      doc.setFont("helvetica", "normal");
      doc.setFontSize(6.5);
      doc.setTextColor(...GRAPHITE_600);
      doc.text(`M${pt.mes}`, bx + barW / 2, chartY + chartH + 4, { align: "center" });
    });
  }

  // Summary strip at bottom of chart card
  const stripY = y + 59;
  doc.setDrawColor(...GRAPHITE_100);
  doc.line(marginX + 5, stripY - 3.5, marginX + contentW - 5, stripY - 3.5);

  const sessoesPaybackTxt =
    result.sessoesTotaisPayback !== null
      ? `${result.sessoesTotaisPayback} sessões totais`
      : "Inviável";

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(`Faturamento Ano 1: ${formatBRL(result.faturamentoAnual, 0)}`, marginX + 6, stripY + 2);
  doc.text(`Payback Total: ${sessoesPaybackTxt}`, marginX + 68, stripY + 2);
  doc.text(
    `Lucro Pós-Quitação: ${formatBRL(result.lucroLiquidoMensalPosQuitacao, 0)}/mês`,
    marginX + contentW - 6,
    stripY + 2,
    { align: "right" }
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(
    `Em 12 meses: ${result.percentualPagoEm12Meses.toFixed(0)}% do valor do equipamento retornado pela operação.`,
    marginX + 6,
    stripY + 8
  );

  // 6. Footer
  const footerY = pageH - 22;
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.35);
  doc.line(marginX, footerY, pageW - marginX, footerY);

  doc.setFont("times", "italic");
  doc.setFontSize(9.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text(
    "AUREN - Confiança, tecnologia e propósito para o crescimento da sua clínica.",
    marginX,
    footerY + 6.5
  );

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(
    "contato@auren.com.br  |  (61) 9332-2477  |  @aurenmed",
    pageW - marginX,
    footerY + 6.5,
    { align: "right" }
  );

  doc.setFontSize(6.8);
  doc.setTextColor(...GRAPHITE_400);
  doc.text(
    "Documento consultivo. Os valores apresentados são estimativas baseadas nas premissas informadas nesta simulação.",
    marginX,
    footerY + 12.5
  );

  const clientSlug = sanitizeFileName(inputs.clienteNome || "simulacao");
  const dateSlug = (inputs.dataSimulacao || getTodaySafe()).replace(/[^0-9-]/g, "");
  doc.save(`AUREN-ROI-${clientSlug || "cliente"}-${dateSlug}.pdf`);
}

function getTodaySafe(): string {
  return new Date().toISOString().slice(0, 10);
}
