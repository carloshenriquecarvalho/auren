import { jsPDF } from "jspdf";
import { GeneratedLaunchPlan, LaunchBriefing } from "./launchPlanTypes";
import { formatBRL, formatIsoDateBR } from "./roi";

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
      img.onload = () =>
        resolve({ width: img.naturalWidth || 1672, height: img.naturalHeight || 941 });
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

function cleanTextForPdf(text: string): string {
  // Remove emojis fora do Latin-1 que o jsPDF com fontes padrão não renderiza
  return text
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s+\n/g, "\n")
    .trim();
}

export async function generateLaunchPlanPdf(
  plan: GeneratedLaunchPlan,
  briefing: LaunchBriefing
): Promise<void> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageW = 210;
  const pageH = 297;
  const marginX = 15;
  const contentW = pageW - marginX * 2; // 180mm
  const bottomLimit = pageH - 24;

  // Paleta AUREN
  const GOLD: [number, number, number] = [184, 150, 46];
  const GOLD_LIGHT: [number, number, number] = [212, 175, 90];
  const GOLD_MUTED: [number, number, number] = [140, 112, 34];
  const OFF_WHITE: [number, number, number] = [247, 245, 240];
  const GRAPHITE_100: [number, number, number] = [228, 225, 219];
  const GRAPHITE_400: [number, number, number] = [138, 135, 128];
  const GRAPHITE_600: [number, number, number] = [92, 90, 85];
  const GRAPHITE_700: [number, number, number] = [61, 59, 56];
  const BLACK_DEEP: [number, number, number] = [17, 16, 16];
  const WHITE: [number, number, number] = [255, 255, 255];

  const logo = await loadImageAsDataUrl("/logo-principal.png");

  let y = 0;

  const drawContinuationHeader = () => {
    doc.setFillColor(...GOLD);
    doc.rect(0, 0, pageW, 1.4, "F");

    doc.setFillColor(...OFF_WHITE);
    doc.rect(0, 1.4, pageW, 15, "F");

    doc.setDrawColor(...GRAPHITE_100);
    doc.setLineWidth(0.25);
    doc.line(0, 16.4, pageW, 16.4);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(
      `AUREN  •  PLANO DE LANÇAMENTO ESTRATÉGICO  •  ${plan.equipamentoNome.toUpperCase()}`,
      marginX,
      10.5
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(briefing.clinicaNome.trim() || "Clínica Parceira AUREN", pageW - marginX, 10.5, {
      align: "right",
    });

    y = 24;
  };

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > bottomLimit) {
      doc.addPage();
      drawContinuationHeader();
    }
  };

  const splitWithFont = (
    text: string,
    maxWidth: number,
    font: "helvetica" | "times",
    style: "normal" | "bold" | "italic",
    size: number
  ): string[] => {
    doc.setFont(font, style);
    doc.setFontSize(size);
    return doc.splitTextToSize(cleanTextForPdf(text), maxWidth);
  };

  const drawSectionHeading = (kicker: string, title: string) => {
    ensureSpace(18);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...GOLD);
    doc.text(kicker.toUpperCase(), marginX, y);

    doc.setFont("times", "bold");
    doc.setFontSize(14);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(title, marginX, y + 6.5);

    doc.setDrawColor(...GOLD_LIGHT);
    doc.setLineWidth(0.35);
    doc.line(marginX, y + 9, marginX + 24, y + 9);
    y += 14;
  };

  // =========================================================================
  // PÁGINA 1 — CAPA EXECUTIVA & DIAGNÓSTICO
  // =========================================================================
  doc.setFillColor(...OFF_WHITE);
  doc.rect(0, 0, pageW, 44, "F");
  doc.setFillColor(...GOLD);
  doc.rect(0, 0, pageW, 2, "F");
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.35);
  doc.line(0, 44, pageW, 44);

  if (logo) {
    const logoH = 24;
    const logoW = logoH * (logo.width / logo.height);
    doc.addImage(logo.dataUrl, "PNG", marginX, 10, logoW, logoH, undefined, "FAST");
  } else {
    doc.setFont("times", "bold");
    doc.setFontSize(22);
    doc.setTextColor(...GOLD);
    doc.text("AUREN", marginX, 23);
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD);
  doc.text("PLANO DE LANÇAMENTO ESTRATÉGICO", pageW - marginX, 14, { align: "right" });

  doc.setFont("times", "normal");
  doc.setFontSize(17);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(`Lançamento ${plan.equipamentoNome}`, pageW - marginX, 22.5, { align: "right" });

  const dataLancFmt = formatIsoDateBR(briefing.dataLancamento) || "A definir";
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.2);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(`Início previsto: ${dataLancFmt}`, pageW - marginX, 29.5, { align: "right" });
  doc.text(`Categoria: ${plan.equipamentoCategoria}`, pageW - marginX, 35, { align: "right" });

  // Card de Identificação da Clínica
  y = 50;
  doc.setFillColor(...WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, contentW, 24, 1.5, 1.5, "FD");
  doc.setFillColor(...GOLD);
  doc.rect(marginX, y, 1.6, 24, "F");

  const c1 = marginX + 6;
  const c2 = marginX + 68;
  const c3 = marginX + 128;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(6.8);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("CLÍNICA", c1, y + 7);
  doc.text("PROFISSIONAL RESPONSÁVEL", c2, y + 7);
  doc.text("LOCALIZAÇÃO & INSTAGRAM", c3, y + 7);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(9.5);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(doc.splitTextToSize(briefing.clinicaNome.trim() || "Não informado", 56)[0], c1, y + 13.5);
  doc.setFont("helvetica", "normal");
  doc.text(
    doc.splitTextToSize(briefing.profissionalNome.trim() || "Não informado", 54)[0],
    c2,
    y + 13.5
  );
  doc.text(doc.splitTextToSize(briefing.cidadeBairro.trim() || "Brasil", 48)[0], c3, y + 13.5);

  doc.setFontSize(7.5);
  doc.setTextColor(...GRAPHITE_600);
  doc.text(briefing.whatsapp.trim() || "", c1, y + 19.5);
  doc.text(plan.resumoExecutivo.formatoEscolhidoLabel.slice(0, 32), c2, y + 19.5);
  doc.text(briefing.instagram.trim() || "", c3, y + 19.5);

  // 4 KPIs Executivos
  y = 80;
  const gap = 3.5;
  const kpiW = (contentW - gap * 3) / 4;
  const kpiH = 28;

  const kpis = [
    {
      dark: true,
      label: "META FATURAMENTO MÊS 1",
      value: formatBRL(plan.resumoExecutivo.metaFaturamentoMes1, 0),
      sub: "Projeção inicial do lançamento",
    },
    {
      dark: false,
      label: "META DE SESSÕES",
      value: `${plan.resumoExecutivo.metaSessoesMes1} sessões`,
      sub: "Primeiros 30 dias",
    },
    {
      dark: false,
      label: "TICKET SUGERIDO",
      value: formatBRL(plan.resumoExecutivo.ticketSugerido, 0),
      sub: "Valor base por sessão",
    },
    {
      dark: false,
      label: "HORIZONTE DO PLANO",
      value: "30 dias",
      sub: "4 fases práticas (D-14 a D30)",
    },
  ];

  kpis.forEach((kpi, idx) => {
    const kx = marginX + (kpiW + gap) * idx;
    if (kpi.dark) {
      doc.setFillColor(...BLACK_DEEP);
      doc.roundedRect(kx, y, kpiW, kpiH, 1.5, 1.5, "F");
      doc.setFillColor(...GOLD);
      doc.rect(kx, y, kpiW, 1.2, "F");
    } else {
      doc.setFillColor(...OFF_WHITE);
      doc.setDrawColor(...GRAPHITE_100);
      doc.roundedRect(kx, y, kpiW, kpiH, 1.5, 1.5, "FD");
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.2);
    doc.setTextColor(...(kpi.dark ? GOLD_LIGHT : GOLD_MUTED));
    doc.text(kpi.label, kx + 3.5, y + 7.5);

    doc.setFont("times", "bold");
    doc.setFontSize(13.5);
    doc.setTextColor(...(kpi.dark ? GOLD_LIGHT : BLACK_DEEP));
    doc.text(kpi.value, kx + 3.5, y + 16.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...(kpi.dark ? ([210, 206, 198] as [number, number, number]) : GRAPHITE_600));
    doc.text(kpi.sub, kx + 3.5, y + 23);
  });

  // Posicionamento & Promessa
  y = 115;
  drawSectionHeading("01 • Direcionamento Estratégico", "Posicionamento & Promessa Central");

  const posLines = splitWithFont(
    plan.resumoExecutivo.posicionamento,
    contentW - 12,
    "helvetica",
    "normal",
    8.5
  );
  const promLines = splitWithFont(
    plan.resumoExecutivo.promessaCentral,
    contentW - 12,
    "helvetica",
    "normal",
    8.5
  );
  const pubLines = splitWithFont(
    plan.resumoExecutivo.publicoAlvo,
    contentW - 12,
    "helvetica",
    "normal",
    8.5
  );
  const boxH = 29 + (posLines.length + promLines.length + pubLines.length) * 4.4;

  ensureSpace(boxH + 4);
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(marginX, y, contentW, boxH, 1.5, 1.5, "FD");

  let by = y + 7;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("POSICIONAMENTO DA CLÍNICA", marginX + 5, by);
  by += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAPHITE_700);
  doc.text(posLines, marginX + 5, by);
  by += posLines.length * 4.4 + 3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("PROMESSA CENTRAL DA TECNOLOGIA", marginX + 5, by);
  by += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(promLines, marginX + 5, by);
  by += promLines.length * 4.4 + 3;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("PÚBLICO-ALVO & PROCEDIMENTOS FOCO", marginX + 5, by);
  by += 4.5;
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.5);
  doc.setTextColor(...GRAPHITE_700);
  doc.text(pubLines, marginX + 5, by);

  y += boxH + 8;

  // Ofertas Comerciais Sugeridas
  drawSectionHeading("02 • Arquitetura Comercial", "Ofertas & Pacotes Sugeridos para Estreia");

  plan.ofertasSugeridas.forEach((offer) => {
    const descLines = splitWithFont(offer.descricao, contentW - 12, "helvetica", "normal", 8.2);
    const gatilhoLines = splitWithFont(
      `Gatilho / Bônus: ${offer.gatilho}`,
      contentW - 12,
      "helvetica",
      "bold",
      7.8
    );
    const cardH = 19 + descLines.length * 4.1 + gatilhoLines.length * 4;
    ensureSpace(cardH + 4);

    doc.setFillColor(...WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(marginX, y, contentW, cardH, 1.5, 1.5, "FD");
    doc.setFillColor(...GOLD);
    doc.rect(marginX, y, 1.4, cardH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(offer.tipo.toUpperCase(), marginX + 5, y + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.2);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(offer.titulo), marginX + 5, y + 11.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(offer.precoReferencia, marginX + contentW - 5, y + 11.2, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.2);
    doc.setTextColor(...GRAPHITE_700);
    doc.text(descLines, marginX + 5, y + 16);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.8);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(gatilhoLines, marginX + 5, y + 16 + descLines.length * 4.1 + 1);

    y += cardH + 3.5;
  });

  // =========================================================================
  // CRONOGRAMA PRÁTICO DE 30 DIAS (4 FASES)
  // =========================================================================
  doc.addPage();
  drawContinuationHeader();
  drawSectionHeading("03 • Plano de Ação Prático", "Cronograma de Lançamento (D-14 a D30)");

  plan.cronograma.forEach((phase) => {
    const objLines = splitWithFont(phase.objetivo, contentW - 10, "helvetica", "normal", 7.8);
    const headerH = 16 + objLines.length * 4;
    ensureSpace(headerH + 26);

    // Cabeçalho da Fase
    doc.setFillColor(...BLACK_DEEP);
    doc.roundedRect(marginX, y, contentW, headerH, 1.5, 1.5, "F");
    doc.setFillColor(...GOLD);
    doc.rect(marginX, y, contentW, 1.2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.2);
    doc.setTextColor(...GOLD_LIGHT);
    doc.text(
      `${phase.fase.toUpperCase()}  •  ${phase.periodoLabel.toUpperCase()}`,
      marginX + 5,
      y + 6.5
    );

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...WHITE);
    doc.text(`${phase.dataInicio} a ${phase.dataFim}`, marginX + contentW - 5, y + 6.5, {
      align: "right",
    });

    doc.setFont("times", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(...WHITE);
    doc.text(cleanTextForPdf(phase.titulo), marginX + 5, y + 12.2);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.8);
    doc.setTextColor(215, 212, 205);
    doc.text(objLines, marginX + 5, y + 16.5);

    y += headerH + 3;

    // Ações da Fase
    phase.acoes.forEach((acao) => {
      const descLines = splitWithFont(acao.descricao, contentW - 26, "helvetica", "normal", 8);
      const itemH = Math.max(17, 13 + descLines.length * 4);
      ensureSpace(itemH + 3);

      doc.setFillColor(...WHITE);
      doc.setDrawColor(...GRAPHITE_100);
      doc.roundedRect(marginX, y, contentW, itemH, 1.2, 1.2, "FD");

      // Checkbox visual imprimível
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.35);
      doc.rect(marginX + 4, y + 4.5, 3.6, 3.6);

      // Badge do Dia + Data
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(...GOLD_MUTED);
      doc.text(`${acao.dia} (${acao.data})`, marginX + 10.5, y + 6.2);

      // Canal e responsável à direita
      doc.setFont("helvetica", "normal");
      doc.setFontSize(7);
      doc.setTextColor(...GRAPHITE_600);
      doc.text(`${acao.canal}  |  ${acao.responsavel}`, marginX + contentW - 4, y + 6.2, {
        align: "right",
      });

      // Título da Ação
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.8);
      doc.setTextColor(...BLACK_DEEP);
      doc.text(cleanTextForPdf(acao.titulo), marginX + 10.5, y + 10.8);

      // Descrição
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(...GRAPHITE_700);
      doc.text(descLines, marginX + 10.5, y + 15);

      y += itemH + 2.5;
    });

    y += 4;
  });

  // =========================================================================
  // IDEIAS DE CONTEÚDO & MARKETING
  // =========================================================================
  doc.addPage();
  drawContinuationHeader();
  drawSectionHeading("04 • Conteúdo & Atração", "Pauta Pronta de Conteúdos (Instagram)");

  plan.ideiasConteudo.forEach((idea, index) => {
    const ganchoLines = splitWithFont(
      `Gancho: "${idea.gancho}"`,
      contentW - 12,
      "helvetica",
      "bold",
      8
    );
    const rotLines = splitWithFont(idea.roteiroCurto, contentW - 12, "helvetica", "normal", 8);
    const ctaLines = splitWithFont(`CTA: ${idea.cta}`, contentW - 12, "helvetica", "bold", 8);
    const cardH = 16 + (ganchoLines.length + rotLines.length + ctaLines.length) * 4 + 3;

    ensureSpace(cardH + 3.5);

    doc.setFillColor(...OFF_WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(marginX, y, contentW, cardH, 1.5, 1.5, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(`${String(index + 1).padStart(2, "0")} • ${idea.formato.toUpperCase()}`, marginX + 5, y + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.2);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(idea.titulo), marginX + 5, y + 11);

    let cy = y + 15.5;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(...GRAPHITE_700);
    doc.text(ganchoLines, marginX + 5, cy);
    cy += ganchoLines.length * 4 + 1;

    doc.setFont("helvetica", "normal");
    doc.setTextColor(...GRAPHITE_600);
    doc.text(rotLines, marginX + 5, cy);
    cy += rotLines.length * 4 + 1;

    doc.setFont("helvetica", "bold");
    doc.setTextColor(...GOLD_MUTED);
    doc.text(ctaLines, marginX + 5, cy);

    y += cardH + 3.5;
  });

  // =========================================================================
  // SCRIPTS PRONTOS DE WHATSAPP
  // =========================================================================
  ensureSpace(40);
  y += 4;
  drawSectionHeading("05 • Conversão Direta", "Scripts Prontos de WhatsApp");

  plan.scriptsWhatsapp.forEach((script) => {
    const msgLines = splitWithFont(script.mensagem, contentW - 14, "helvetica", "normal", 8.1);
    const cardH = 17 + msgLines.length * 4.1;
    ensureSpace(cardH + 4);

    doc.setFillColor(...WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(marginX, y, contentW, cardH, 1.5, 1.5, "FD");
    doc.setFillColor(...GOLD);
    doc.rect(marginX, y, 1.6, cardH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(cleanTextForPdf(script.momento).toUpperCase(), marginX + 6, y + 6);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(script.titulo), marginX + 6, y + 10.8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.1);
    doc.setTextColor(...GRAPHITE_700);
    doc.text(msgLines, marginX + 6, y + 15.5);

    y += cardH + 3.5;
  });

  // =========================================================================
  // TRÁFEGO PAGO, CHECKLIST & KPIs
  // =========================================================================
  doc.addPage();
  drawContinuationHeader();
  drawSectionHeading("06 • Aquisição Local", "Plano de Tráfego & Divulgação");

  const estLines = splitWithFont(
    plan.planoTrafego.estrategia,
    contentW - 12,
    "helvetica",
    "normal",
    8.3
  );
  const segLines = splitWithFont(
    `Segmentação sugerida: ${plan.planoTrafego.segmentacao}`,
    contentW - 12,
    "helvetica",
    "bold",
    8
  );
  const trafBoxH = 17 + (estLines.length + segLines.length) * 4.2;
  ensureSpace(trafBoxH + 6);

  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GRAPHITE_100);
  doc.roundedRect(marginX, y, contentW, trafBoxH, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text(plan.planoTrafego.verbaLabel.toUpperCase(), marginX + 5, y + 6.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8.3);
  doc.setTextColor(...GRAPHITE_700);
  doc.text(estLines, marginX + 5, y + 11.5);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(segLines, marginX + 5, y + 11.5 + estLines.length * 4.2 + 2);
  y += trafBoxH + 4;

  plan.planoTrafego.campanhas.forEach((camp) => {
    const objLines = splitWithFont(
      `Objetivo: ${camp.objetivo} | Criativo: ${camp.criativo}`,
      contentW - 12,
      "helvetica",
      "normal",
      7.9
    );
    const ch = 14 + objLines.length * 4;
    ensureSpace(ch + 3);

    doc.setFillColor(...WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(marginX, y, contentW, ch, 1.2, 1.2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(camp.nome), marginX + 5, y + 6.2);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(camp.orcamentoSugerido, marginX + contentW - 5, y + 6.2, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.9);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(objLines, marginX + 5, y + 11);

    y += ch + 2.5;
  });

  // Checklist de Prontidão
  y += 5;
  drawSectionHeading("07 • Prontidão Operacional", "Checklist Antes de Abrir a Agenda");

  plan.checklistProntidao.forEach((grupo) => {
    ensureSpace(14 + grupo.itens.length * 6.5);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.5);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(grupo.categoria.toUpperCase(), marginX, y);
    y += 5;

    grupo.itens.forEach((item) => {
      const lines = splitWithFont(item, contentW - 12, "helvetica", "normal", 8.2);
      ensureSpace(lines.length * 4.5 + 2);
      doc.setDrawColor(...GOLD);
      doc.setLineWidth(0.3);
      doc.rect(marginX + 1, y - 3, 3.2, 3.2);

      doc.setFont("helvetica", "normal");
      doc.setFontSize(8.2);
      doc.setTextColor(...GRAPHITE_700);
      doc.text(lines, marginX + 7, y);
      y += lines.length * 4.3 + 2;
    });

    y += 2;
  });

  // =========================================================================
  // 08 • INDICADORES DE SUCESSO & DIÁRIO DE BORDO DO 1º MÊS (UNIFICADO)
  // =========================================================================
  doc.addPage();
  drawContinuationHeader();
  drawSectionHeading(
    "08 • Indicadores & Diário de Bordo",
    "Indicadores de Sucesso & Controle Diário (1º ao 30º Dia)"
  );

  const metaSessoesRef = plan.resumoExecutivo.metaSessoesMes1;
  const metaLeadsRef = Math.max(30, Math.round(metaSessoesRef * 2.5));
  const metaLeadsDiaRef = Math.max(2, Math.ceil(metaLeadsRef / 22));
  const metaAvalRef = Math.max(metaSessoesRef, Math.ceil(metaSessoesRef / 0.6));
  const metaSessoesSemRef = Math.ceil(metaSessoesRef / 4);
  const metaFatRef = formatBRL(plan.resumoExecutivo.metaFaturamentoMes1, 0);
  const metaFatSemRef = formatBRL(plan.resumoExecutivo.metaFaturamentoMes1 / 4, 0);

  // Bloco A — Resumo visual do funil de metas (Mensal -> Semanal -> Diário)
  const funnelCardW = (contentW - 9) / 4;
  const funnelCardH = 23;
  const funnelCards = [
    {
      label: "CAPTAÇÃO (LEADS)",
      val: `${metaLeadsRef} no mês`,
      sub: `~${metaLeadsDiaRef}/dia útil • ${Math.ceil(metaLeadsRef / 4)}/sem`,
      dark: false,
    },
    {
      label: "AVALIAÇÕES",
      val: `${metaAvalRef} no mês`,
      sub: `~${Math.ceil(metaAvalRef / 4)}/sem (≥ 40% leads)`,
      dark: false,
    },
    {
      label: "SESSÕES / VENDAS",
      val: `${metaSessoesRef} no mês`,
      sub: `~${metaSessoesSemRef}/semana`,
      dark: false,
    },
    {
      label: "FATURAMENTO MÊS 1",
      val: metaFatRef,
      sub: `Alvo: ${metaFatSemRef}/sem`,
      dark: true,
    },
  ];

  funnelCards.forEach((card, idx) => {
    const fx = marginX + (funnelCardW + 3) * idx;
    if (card.dark) {
      doc.setFillColor(...BLACK_DEEP);
      doc.roundedRect(fx, y, funnelCardW, funnelCardH, 1.4, 1.4, "F");
      doc.setFillColor(...GOLD);
      doc.rect(fx, y, funnelCardW, 1.1, "F");
    } else {
      doc.setFillColor(...OFF_WHITE);
      doc.setDrawColor(...GRAPHITE_100);
      doc.roundedRect(fx, y, funnelCardW, funnelCardH, 1.4, 1.4, "FD");
    }

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6);
    doc.setTextColor(...(card.dark ? GOLD_LIGHT : GOLD_MUTED));
    doc.text(card.label, fx + 3, y + 6);

    doc.setFont("times", "bold");
    doc.setFontSize(11.5);
    doc.setTextColor(...(card.dark ? GOLD_LIGHT : BLACK_DEEP));
    doc.text(card.val, fx + 3, y + 13.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.6);
    doc.setTextColor(...(card.dark ? ([215, 212, 205] as [number, number, number]) : GRAPHITE_600));
    doc.text(card.sub, fx + 3, y + 19.2);
  });

  y += funnelCardH + 6;

  // Bloco B — Detalhamento dos Indicadores + Plano de Ação se abaixo da meta
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("O QUE ACOMPANHAR E COMO AGIR SE FICAR ABAIXO DA META", marginX, y);
  y += 4;

  plan.kpisAcompanhamento.forEach((kpi) => {
    const etapa = kpi.etapaFunil ? `${kpi.etapaFunil} • ` : "";
    const ritmo = [kpi.ritmoDiario, kpi.ritmoSemanal].filter(Boolean).join("  |  ");
    const comoLines = splitWithFont(
      `Como medir: ${kpi.comoMedir}`,
      contentW - 12,
      "helvetica",
      "normal",
      7.6
    );
    const acaoLines = kpi.acaoSeAbaixo
      ? splitWithFont(
          `Se estiver abaixo da meta: ${kpi.acaoSeAbaixo}`,
          contentW - 12,
          "helvetica",
          "bold",
          7.4
        )
      : [];

    const cardH =
      13 +
      (ritmo ? 4.2 : 0) +
      comoLines.length * 3.8 +
      (acaoLines.length > 0 ? acaoLines.length * 3.8 + 1.5 : 0);

    ensureSpace(cardH + 3);

    doc.setFillColor(...WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(marginX, y, contentW, cardH, 1.3, 1.3, "FD");
    doc.setFillColor(...GOLD);
    doc.rect(marginX, y, 1.3, cardH, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.4);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(`${etapa}${kpi.metrica}`), marginX + 4.5, y + 5.8);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(cleanTextForPdf(kpi.metaSugerida), marginX + contentW - 4, y + 5.8, {
      align: "right",
    });

    let ky = y + 10.2;
    if (ritmo) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.2);
      doc.setTextColor(...GRAPHITE_600);
      doc.text(`Ritmo esperado: ${cleanTextForPdf(ritmo)}`, marginX + 4.5, ky);
      ky += 4.2;
    }

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...GRAPHITE_700);
    doc.text(comoLines, marginX + 4.5, ky);
    ky += comoLines.length * 3.8 + 1.2;

    if (acaoLines.length > 0) {
      doc.setFont("helvetica", "bold");
      doc.setFontSize(7.4);
      doc.setTextColor(...GOLD_MUTED);
      doc.text(acaoLines, marginX + 4.5, ky);
    }

    y += cardH + 2.6;
  });

  // Bloco C — Marcos Semanais (Checkpoints D7, D14, D21, D30)
  y += 2;
  ensureSpace(28);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("MARCOS SEMANAIS (METAS ACUMULADAS PARA CONFERIR A CADA 7 DIAS)", marginX, y);
  y += 4;

  const weekW = (contentW - 9) / 4;
  const weekH = 19;
  const weeks = [
    { titulo: "SEMANA 1 (D1–D7)", pct: 0.25 },
    { titulo: "SEMANA 2 (D8–D14)", pct: 0.5 },
    { titulo: "SEMANA 3 (D15–D21)", pct: 0.75 },
    { titulo: "SEMANA 4 (D22–D30)", pct: 1 },
  ];

  weeks.forEach((wk, idx) => {
    const wx = marginX + (weekW + 3) * idx;
    doc.setFillColor(...OFF_WHITE);
    doc.setDrawColor(...GRAPHITE_100);
    doc.roundedRect(wx, y, weekW, weekH, 1.2, 1.2, "FD");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(wk.titulo, wx + 3, y + 5.2);

    const leadsAcum = Math.round(metaLeadsRef * wk.pct);
    const sessoesAcum = Math.round(metaSessoesRef * wk.pct);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(`Alvo: ${leadsAcum} leads | ${sessoesAcum} vend.`, wx + 3, y + 10.5);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.8);
    doc.setTextColor(...GRAPHITE_600);
    doc.text("Real: _____ L | _____ V", wx + 3, y + 16);
  });

  y += weekH + 6;

  // Bloco D — Instruções + Diário de Bordo (1º ao 30º Dia)
  const instrucaoTexto =
    `Como usar seu Diário de Bordo junto aos indicadores acima: ao final de cada dia, anote quantos clientes interessados você captou, quantas sessões fechou e uma frase curta sobre a evolução em direção à meta mensal (${metaLeadsRef} leads e ${metaSessoesRef} sessões / ${metaFatRef}). A cada 7 dias, compare a soma com os Marcos Semanais.`;
  const exemploTexto =
    `Exemplo prático — Dia 1: "Hoje captei 12 clientes de ${metaLeadsRef}, que é a meta do mês, e fechei 2 sessões de ${metaSessoesRef}. Ação: disparo Lista VIP."`;

  const instLines = splitWithFont(
    instrucaoTexto,
    contentW - 12,
    "helvetica",
    "normal",
    7.8
  );
  const exLines = splitWithFont(
    exemploTexto,
    contentW - 12,
    "helvetica",
    "bold",
    7.7
  );
  const instBoxH = 16.5 + (instLines.length + exLines.length) * 4;

  ensureSpace(instBoxH + 28);
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, contentW, instBoxH, 1.5, 1.5, "FD");
  doc.setFillColor(...GOLD);
  doc.rect(marginX, y, 1.6, instBoxH, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("DIÁRIO DE BORDO DO 1º MÊS — INSTRUÇÕES (IMPRESSO OU DIGITAL)", marginX + 5.5, y + 6.2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.8);
  doc.setTextColor(...GRAPHITE_700);
  doc.text(instLines, marginX + 5.5, y + 11.2);

  const exY = y + 11.2 + instLines.length * 4 + 1.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.7);
  doc.setTextColor(...BLACK_DEEP);
  doc.text(exLines, marginX + 5.5, exY);

  y += instBoxH + 4.5;

  const colDiaW = 22;
  const colCapW = 20;
  const colFecW = 20;
  const colNoteX = marginX + colDiaW + colCapW + colFecW;

  const drawTrackerTableHeader = () => {
    doc.setFillColor(...BLACK_DEEP);
    doc.rect(marginX, y, contentW, 7, "F");
    doc.setFont("helvetica", "bold");
    doc.setFontSize(6.6);
    doc.setTextColor(...GOLD_LIGHT);
    doc.text("DIA", marginX + 3, y + 4.8);
    doc.text("CAPTADOS", marginX + colDiaW + 2, y + 4.8);
    doc.text("FECHADOS", marginX + colDiaW + colCapW + 2, y + 4.8);
    doc.text("REGISTRO DO DIA (EVOLUÇÃO DA META E OBSERVAÇÕES)", colNoteX + 3, y + 4.8);
    y += 7;
  };

  drawTrackerTableHeader();

  const rowH = 11.4;
  for (let dia = 1; dia <= 30; dia++) {
    if (y + rowH > bottomLimit) {
      doc.addPage();
      drawContinuationHeader();
      drawTrackerTableHeader();
    }

    if (dia % 2 === 0) {
      doc.setFillColor(...OFF_WHITE);
      doc.rect(marginX, y, contentW, rowH, "F");
    } else {
      doc.setFillColor(...WHITE);
      doc.rect(marginX, y, contentW, rowH, "F");
    }

    doc.setDrawColor(...GRAPHITE_100);
    doc.setLineWidth(0.25);
    doc.rect(marginX, y, contentW, rowH, "S");
    doc.line(marginX + colDiaW, y, marginX + colDiaW, y + rowH);
    doc.line(marginX + colDiaW + colCapW, y, marginX + colDiaW + colCapW, y + rowH);
    doc.line(colNoteX, y, colNoteX, y + rowH);

    // Identificação do dia
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.6);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(`${dia}º dia`, marginX + 3, y + 4.8);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(6.2);
    doc.setTextColor(...GRAPHITE_400);
    doc.text(`Dia ${dia} • __/__`, marginX + 3, y + 9);

    // Guias sutis nos campos numéricos e de texto
    doc.setDrawColor(...GRAPHITE_100);
    doc.setLineWidth(0.2);
    doc.line(marginX + colDiaW + 3, y + 8.8, marginX + colDiaW + colCapW - 3, y + 8.8);
    doc.line(
      marginX + colDiaW + colCapW + 3,
      y + 8.8,
      colNoteX - 3,
      y + 8.8
    );
    doc.line(colNoteX + 3, y + 8.8, marginX + contentW - 4, y + 8.8);

    y += rowH;
  }

  // Bloco E — Quadro de fechamento do mês após o 30º dia
  y += 5;
  ensureSpace(26);
  doc.setFillColor(...OFF_WHITE);
  doc.setDrawColor(...GOLD_LIGHT);
  doc.setLineWidth(0.35);
  doc.roundedRect(marginX, y, contentW, 24, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.2);
  doc.setTextColor(...GOLD_MUTED);
  doc.text("FECHAMENTO DO 1º MÊS (RESUMO NO 30º DIA)", marginX + 5, y + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(...GRAPHITE_700);
  doc.text(
    `Total captado: _______ / ${metaLeadsRef} leads    Sessões fechadas: _______ / ${metaSessoesRef}    Faturamento: R$ ____________`,
    marginX + 5,
    y + 12.5
  );
  doc.text("Ação que mais gerou resultado no mês:", marginX + 5, y + 19.2);
  doc.setDrawColor(...GRAPHITE_400);
  doc.setLineWidth(0.25);
  doc.line(marginX + 58, y + 19.6, marginX + contentW - 5, y + 19.6);

  // =========================================================================
  // RODAPÉ INSTITUCIONAL EM TODAS AS PÁGINAS
  // =========================================================================
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    const footerY = pageH - 16;
    doc.setDrawColor(...GOLD_LIGHT);
    doc.setLineWidth(0.3);
    doc.line(marginX, footerY, pageW - marginX, footerY);

    doc.setFont("times", "italic");
    doc.setFontSize(8.5);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(
      "AUREN — Tecnologia, confiança e direção estratégica para o crescimento da sua clínica.",
      marginX,
      footerY + 5.5
    );

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.2);
    doc.setTextColor(...GRAPHITE_600);
    doc.text(
      `contato@auren.com.br  |  (61) 9332-2477  |  Página ${p} de ${totalPages}`,
      pageW - marginX,
      footerY + 5.5,
      { align: "right" }
    );

    doc.setFontSize(6.6);
    doc.setTextColor(...GRAPHITE_400);
    doc.text(
      "Material consultivo exclusivo para clientes AUREN. Adapte os protocolos e comunicações às normas éticas vigentes do seu conselho.",
      marginX,
      footerY + 10.5
    );
  }

  const clinicaSlug = sanitizeFileName(briefing.clinicaNome || "clinica");
  const equipSlug = sanitizeFileName(plan.equipamentoNome || "tecnologia");
  doc.save(`AUREN-Plano-Lancamento-${equipSlug}-${clinicaSlug}.pdf`);
}
