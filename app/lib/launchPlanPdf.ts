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
  const GRAPHITE_50: [number, number, number] = [242, 240, 235];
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

  const posLines = doc.splitTextToSize(cleanTextForPdf(plan.resumoExecutivo.posicionamento), contentW - 10);
  const promLines = doc.splitTextToSize(cleanTextForPdf(plan.resumoExecutivo.promessaCentral), contentW - 10);
  const pubLines = doc.splitTextToSize(cleanTextForPdf(plan.resumoExecutivo.publicoAlvo), contentW - 10);
  const boxH = 22 + (posLines.length + promLines.length + pubLines.length) * 4.4;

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
    const descLines = doc.splitTextToSize(cleanTextForPdf(offer.descricao), contentW - 12);
    const gatilhoLines = doc.splitTextToSize(
      `Gatilho / Bônus: ${cleanTextForPdf(offer.gatilho)}`,
      contentW - 12
    );
    const cardH = 17 + descLines.length * 4.1 + gatilhoLines.length * 4;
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
    const objLines = doc.splitTextToSize(cleanTextForPdf(phase.objetivo), contentW - 10);
    const headerH = 14 + objLines.length * 4;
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
      const descLines = doc.splitTextToSize(cleanTextForPdf(acao.descricao), contentW - 26);
      const itemH = Math.max(17, 12 + descLines.length * 4);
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
    const ganchoLines = doc.splitTextToSize(
      `Gancho: "${cleanTextForPdf(idea.gancho)}"`,
      contentW - 12
    );
    const rotLines = doc.splitTextToSize(cleanTextForPdf(idea.roteiroCurto), contentW - 12);
    const ctaLines = doc.splitTextToSize(`CTA: ${cleanTextForPdf(idea.cta)}`, contentW - 12);
    const cardH = 14 + (ganchoLines.length + rotLines.length + ctaLines.length) * 4 + 3;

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
    const msgLines = doc.splitTextToSize(cleanTextForPdf(script.mensagem), contentW - 14);
    const cardH = 15 + msgLines.length * 4.1;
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

  const estLines = doc.splitTextToSize(cleanTextForPdf(plan.planoTrafego.estrategia), contentW - 10);
  const segLines = doc.splitTextToSize(
    `Segmentação sugerida: ${cleanTextForPdf(plan.planoTrafego.segmentacao)}`,
    contentW - 10
  );
  const trafBoxH = 16 + (estLines.length + segLines.length) * 4.2;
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
    const objLines = doc.splitTextToSize(
      `Objetivo: ${cleanTextForPdf(camp.objetivo)} | Criativo: ${cleanTextForPdf(camp.criativo)}`,
      contentW - 10
    );
    const ch = 13 + objLines.length * 4;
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
      const lines = doc.splitTextToSize(cleanTextForPdf(item), contentW - 10);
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

  // KPIs do 1º Mês
  y += 3;
  drawSectionHeading("08 • Acompanhamento", "Indicadores de Sucesso no 1º Mês");

  plan.kpisAcompanhamento.forEach((kpi, idx) => {
    ensureSpace(11);
    if (idx % 2 === 0) {
      doc.setFillColor(...GRAPHITE_50);
      doc.rect(marginX, y - 4, contentW, 9.5, "F");
    }
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(...BLACK_DEEP);
    doc.text(cleanTextForPdf(kpi.metrica), marginX + 3, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(8.2);
    doc.setTextColor(...GOLD_MUTED);
    doc.text(cleanTextForPdf(kpi.metaSugerida), marginX + 75, y);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.6);
    doc.setTextColor(...GRAPHITE_600);
    const comoLines = doc.splitTextToSize(cleanTextForPdf(kpi.comoMedir), 68);
    doc.text(comoLines[0], marginX + contentW - 3, y, { align: "right" });

    y += 10;
  });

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
