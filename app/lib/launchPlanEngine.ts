import { getProduto } from "./produtos";
import { getEquipmentPlaybook } from "./launchPlaybooks";
import {
  BasePacientes,
  FormatoLancamento,
  GeneratedLaunchPlan,
  LaunchBriefing,
  LaunchPhase,
  LaunchTrafficPlan,
  PerfilPublico,
  TamanhoEquipe,
  VerbaTrafego,
} from "./launchPlanTypes";
import { formatBRL } from "./roi";

function parseIsoDate(isoDate: string): Date {
  const parts = (isoDate || "").split("-").map(Number);
  if (parts.length === 3 && !parts.some(Number.isNaN)) {
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }
  const fallback = new Date();
  fallback.setDate(fallback.getDate() + 14);
  return fallback;
}

function addDaysFormatted(base: Date, offsetDays: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  return `${dd}/${mm}`;
}

function addDaysFullBR(base: Date, offsetDays: number): string {
  const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + offsetDays);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export const FORMATO_LABELS: Record<FormatoLancamento, string> = {
  "open-day": "Open Day / Coquetel VIP na Clínica",
  "semana-avaliacoes": "Semana de Avaliações & Condição Especial",
  "lista-vip-digital": "Lançamento Digital + Lista VIP no WhatsApp",
  hibrido: "Híbrido (Campanha Digital + Evento Presencial)",
};

export const PUBLICO_LABELS: Record<PerfilPublico, string> = {
  "alto-padrao": "Público Alto Padrão / Boutique (foco em exclusividade e experiência)",
  intermediario: "Público Intermediário Premium (equilíbrio entre autoridade e parcelamento)",
  volume: "Público de Volume / Recorrência (foco em pacotes acessíveis e alta agenda)",
};

export const VERBA_LABELS: Record<VerbaTrafego, string> = {
  organico: "Somente Orgânico + Base Atual (R$ 0 em mídia paga)",
  "ate-1000": "Mídia Local Inicial (até R$ 1.000/mês)",
  "1000-3000": "Mídia de Crescimento (R$ 1.000 a R$ 3.000/mês)",
  "acima-3000": "Aceleração Regional (acima de R$ 3.000/mês)",
};

function getResponsavel(
  equipe: TamanhoEquipe,
  papel: "clinico" | "marketing" | "comercial" | "operacional"
): string {
  if (equipe === "solo") return "Profissional titular";
  if (equipe === "enxuta") {
    if (papel === "clinico") return "Profissional titular";
    if (papel === "marketing") return "Titular + Social Media/Freelancer";
    return "Recepção / Atendimento";
  }
  switch (papel) {
    case "clinico":
      return "Corpo clínico";
    case "marketing":
      return "Marketing / Social Media";
    case "comercial":
      return "Concierge / Comercial";
    case "operacional":
      return "Gestão / Recepção";
  }
}

function buildTrafficPlan(
  briefing: LaunchBriefing,
  equipamentoNome: string,
  procedimentoPrincipal: string
): LaunchTrafficPlan {
  const local = briefing.cidadeBairro.trim() || "sua cidade e bairros vizinhos";
  const raio = briefing.perfilPublico === "alto-padrao" ? "5 a 8 km" : "8 a 15 km";

  if (briefing.verbaTrafego === "organico") {
    return {
      verbaLabel: VERBA_LABELS.organico,
      estrategia:
        "Foco 100% em monetizar a audiência e a base atual de pacientes com custo zero de mídia, usando reativação ativa no WhatsApp, Reels de alcance local (com marcação de geolocalização) e parcerias com negócios complementares no bairro.",
      segmentacao: `Pacientes ativos/inativos da clínica + seguidores locais de ${local} + parcerias (salões, studios de pilates, boutiques).`,
      campanhas: [
        {
          nome: "Reativação Direta da Base (WhatsApp 1 a 1)",
          objetivo: "Preencher as primeiras 50% das vagas do lançamento com quem já confia na clínica.",
          orcamentoSugerido: "R$ 0 (tempo dedicado: 45 min/dia)",
          criativo: "Áudio curto + mensagem personalizada com convite da Lista VIP.",
        },
        {
          nome: "Collab Local + Geolocalização no Instagram",
          objetivo: "Atrair novas pacientes qualificadas do bairro sem tráfego pago.",
          orcamentoSugerido: "R$ 0 (permuta estratégica com 2 parceiros locais)",
          criativo: "Reels demonstrando a chegada da tecnologia + convite para avaliação.",
        },
      ],
    };
  }

  if (briefing.verbaTrafego === "ate-1000") {
    return {
      verbaLabel: VERBA_LABELS["ate-1000"],
      estrategia:
        "Orçamento enxuto concentrado em conversão direta no WhatsApp e remarketing para quem já interagiu com o perfil da clínica, evitando desperdiçar verba em públicos frios muito amplos.",
      segmentacao: `Mulheres/público-alvo em um raio de ${raio} de ${local}, interesse em estética/autocuidado + público morno (seguidores e engajamento Instagram 90 dias).`,
      campanhas: [
        {
          nome: `Campanha 1 — Mensagens WhatsApp (${equipamentoNome})`,
          objetivo: "Gerar conversas qualificadas no WhatsApp para lista VIP e avaliações.",
          orcamentoSugerido: "70% da verba (ex.: R$ 20 a R$ 25/dia)",
          criativo: `Reels de 30s da Dra. apresentando o ${equipamentoNome} para ${procedimentoPrincipal}.`,
        },
        {
          nome: "Campanha 2 — Remarketing de Base & Engajamento",
          objetivo: "Lembrar quem curtiu/visitou o perfil de que as vagas de lançamento estão acabando.",
          orcamentoSugerido: "30% da verba (ex.: R$ 8 a R$ 10/dia)",
          criativo: "Stories/Arte elegante com contagem de vagas e bônus exclusivo de estreia.",
        },
      ],
    };
  }

  if (briefing.verbaTrafego === "1000-3000") {
    return {
      verbaLabel: VERBA_LABELS["1000-3000"],
      estrategia:
        "Estrutura completa em 3 camadas: atração local de novos leads, conversão direta no WhatsApp e remarketing de quebra de objeções para elevar o fechamento de pacotes.",
      segmentacao: `Raio de ${raio} de ${local} + Lookalike da base de melhores pacientes + público de engajamento Instagram/WhatsApp.`,
      campanhas: [
        {
          nome: `Campanha 1 — Conversão Direta WhatsApp (${equipamentoNome})`,
          objetivo: "Captar pedidos de avaliação e inscrições na Lista VIP.",
          orcamentoSugerido: "60% da verba",
          criativo: "2 variações de Reels (dor do paciente + diferencial tecnológico) + 1 arte estática.",
        },
        {
          nome: "Campanha 2 — Distribuição de Autoridade Local",
          objetivo: "Posicionar a clínica como referência da nova tecnologia na região.",
          orcamentoSugerido: "20% da verba",
          criativo: "Vídeo de bastidores/unboxing + explicação técnica simplificada.",
        },
        {
          nome: "Campanha 3 — Remarketing de Escassez (Últimas Vagas)",
          objetivo: "Converter indecisos que interagiram mas ainda não agendaram.",
          orcamentoSugerido: "20% da verba",
          criativo: "Quebra da objeção principal + lembrete de encerramento da condição de lançamento.",
        },
      ],
    };
  }

  return {
    verbaLabel: VERBA_LABELS["acima-3000"],
    estrategia:
      "Estratégia de dominação regional: volume constante de leads qualificados via Meta Ads + Google Search (fundo de funil para quem já pesquisa o tratamento) + remarketing multiformato.",
    segmentacao: `Raio estratégico em ${local} (bairros de maior renda), palavras-chave de intenção no Google + Lookalike de clientes VIP.`,
    campanhas: [
      {
        nome: `Meta Ads — Geração de Leads / WhatsApp (${equipamentoNome})`,
        objetivo: "Escalar agendamentos de avaliação com triagem rápida.",
        orcamentoSugerido: "50% da verba",
        criativo: "Teste A/B com 3 Reels (dor, demonstração e autoridade clínica).",
      },
      {
        nome: "Google Ads — Rede de Pesquisa Local",
        objetivo: "Capturar quem já está buscando ativamente pelo procedimento na região.",
        orcamentoSugerido: "30% da verba",
        criativo: `Anúncios para "${procedimentoPrincipal} em ${local}" e "${equipamentoNome}".`,
      },
      {
        nome: "Remarketing Omnichannel (Instagram + Stories)",
        objetivo: "Aumentar taxa de comparecimento e fechamento de pacotes.",
        orcamentoSugerido: "20% da verba",
        criativo: "Bastidores reais, respostas de objeções e oferta de fechamento.",
      },
    ],
  };
}

function getBasePacientesAdvice(base: BasePacientes): string {
  switch (base) {
    case "iniciando":
      return "Como a base ainda está em formação, priorize parcerias locais, indicação premiada ('traga uma amiga') e conteúdo com geolocalização forte.";
    case "ate-200":
      return "Sua base atual já permite um contato 1 a 1 humanizado: envie convites individuais por áudio/texto para as 50 pacientes mais engajadas.";
    case "200-1000":
      return "Segmente sua base em 3 listas (VIPs recorrentes, pacientes dos últimos 6 meses e inativas) para disparar convites escalonados.";
    case "mais-1000":
      return "Você tem uma mina de ouro na base atual: uma campanha estruturada de Lista VIP por WhatsApp pode lotar 100% da agenda do primeiro mês antes mesmo do tráfego frio.";
  }
}

export function generateLaunchPlan(
  equipmentSlug: string,
  briefing: LaunchBriefing
): GeneratedLaunchPlan {
  const produto = getProduto(equipmentSlug);
  const playbook = getEquipmentPlaybook(equipmentSlug);

  const equipamentoNome = produto?.nome ?? equipmentSlug;
  const clinica = briefing.clinicaNome.trim() || "Sua Clínica";
  const profissional = briefing.profissionalNome.trim() || "Dra.";
  const cidade = briefing.cidadeBairro.trim() || "sua região";
  const insta = briefing.instagram.trim()
    ? briefing.instagram.startsWith("@")
      ? briefing.instagram.trim()
      : `@${briefing.instagram.trim()}`
    : "@suaclinica";

  const ticket = briefing.ticketMedio > 0 ? briefing.ticketMedio : playbook.ticketMedioSugerido;
  const metaSessoes =
    briefing.metaVendasMes1 > 0 ? briefing.metaVendasMes1 : playbook.metaSessoesSugerida;
  const metaFaturamento = ticket * metaSessoes;

  const procedimentosSelecionados =
    briefing.procedimentosFoco.length > 0
      ? briefing.procedimentosFoco
      : produto?.indicacoes.slice(0, 3) ?? [playbook.procedimentoEstrela];

  const procedimentoPrincipal = procedimentosSelecionados[0] ?? playbook.procedimentoEstrela;
  const baseDate = parseIsoDate(briefing.dataLancamento);

  // Posicionamento sob medida
  const tomPublico =
    briefing.perfilPublico === "alto-padrao"
      ? `Posicionar o ${equipamentoNome} na ${clinica} como tecnologia exclusiva e de alto padrão em ${cidade}, evitando descontos agressivos e ancorando valor em personalização, segurança e experiência VIP.`
      : briefing.perfilPublico === "volume"
      ? `Posicionar o ${equipamentoNome} na ${clinica} como o tratamento mais desejado e acessível de ${cidade}, com pacotes facilitados, recorrência programada e alta rotatividade de agenda.`
      : `Posicionar o ${equipamentoNome} na ${clinica} com equilíbrio entre autoridade clínica e condição inteligente de estreia, destacando resultados reais em ${procedimentoPrincipal.toLowerCase()}.`;

  const diferencialExtra = briefing.diferencialClinica.trim()
    ? ` Diferencial destacado da clínica: ${briefing.diferencialClinica.trim()}.`
    : "";

  // Ofertas comerciais (3 degraus)
  const valorPacote3 = Math.round(ticket * 3 * 0.9);
  const valorComboVip = Math.round(ticket * 4 * 0.88);

  const ofertasSugeridas = [
    {
      titulo: `1. Porta de Entrada — ${playbook.procedimentoEstrela}`,
      tipo: "Sessão de Estreia",
      descricao: `Ideal para pacientes novas conhecerem o ${equipamentoNome} com avaliação dedicada para ${procedimentoPrincipal.toLowerCase()}.`,
      precoReferencia: `${formatBRL(ticket, 0)} / sessão`,
      gatilho: `Bônus de lançamento: ${playbook.bonusAncoragem}.`,
    },
    {
      titulo: `2. Oferta Principal — ${playbook.comboSugerido}`,
      tipo: "Protocolo Recomendado (Maior Lucro)",
      descricao:
        "Pacote estruturado de 3 sessões (ou ciclo inicial completo) que garante resultado clínico consistente e previsibilidade de caixa.",
      precoReferencia: `${formatBRL(valorPacote3, 0)} (ou até 6x sem juros)`,
      gatilho: "Condição exclusiva de lançamento limitada às primeiras 15 vagas.",
    },
    {
      titulo: "3. Experiência VIP / Indique e Ganhe",
      tipo: "Ticket Elevado & Tração",
      descricao:
        "Protocolo completo associado a cuidados complementares da clínica + benefício especial quando a paciente indica uma amiga que também fecha.",
      precoReferencia: `${formatBRL(valorComboVip, 0)} (pacote completo)`,
      gatilho: "Prioridade de agenda + mimo exclusivo de boas-vindas na clínica.",
    },
  ];

  // Ação específica do formato escolhido para a Fase 3
  const acaoDiaD =
    briefing.formatoLancamento === "open-day"
      ? {
          titulo: `Execução do ${playbook.ganchoEvento}`,
          descricao: `Receba as pacientes agendadas com ambiente decorado (café/espumante/água aromatizada), faça demonstrações breves ou avaliações personalizadas com o ${equipamentoNome} e apresente a condição exclusiva válida apenas no dia do evento.`,
        }
      : briefing.formatoLancamento === "semana-avaliacoes"
      ? {
          titulo: "Abertura da Semana de Avaliações Exclusivas",
          descricao: `Bloco de horários dedicados exclusivamente para diagnóstico e protocolo personalizado com ${equipamentoNome}. Cada paciente sai com plano de tratamento impresso e condição especial válida por 48h.`,
        }
      : briefing.formatoLancamento === "lista-vip-digital"
      ? {
          titulo: "Abertura Oficial do Carrinho / Agenda no Grupo VIP",
          descricao: `Envie vídeo de 60s da ${profissional} no WhatsApp VIP revelando a condição de estreia e libere o link de agendamento com contagem regressiva real das vagas disponíveis.`,
        }
      : {
          titulo: `Lançamento Híbrido: Lista VIP + ${playbook.ganchoEvento}`,
          descricao: `Abra as primeiras vagas 24h antes no WhatsApp VIP para pacientes da casa e realize o dia presencial de experiências/avaliações na ${clinica} para maximizar fechamentos de pacotes.`,
        };

  // Cronograma completo de 4 Fases (30 dias)
  const cronograma: LaunchPhase[] = [
    {
      fase: "Fase 1",
      titulo: "Preparação, Bastidores & Aquecimento",
      periodoLabel: "D-14 a D-8 (Pré-aquecimento)",
      dataInicio: addDaysFormatted(baseDate, -14),
      dataFim: addDaysFormatted(baseDate, -8),
      objetivo:
        "Preparar equipe, precificação, sala e despertar curiosidade genuína na base atual e no Instagram antes de anunciar a venda.",
      acoes: [
        {
          dia: "D-14",
          data: addDaysFormatted(baseDate, -14),
          titulo: "Definição de preços, pacotes e metas do 1º mês",
          descricao: `Valide a tabela comercial (${formatBRL(ticket, 0)}/sessão e pacotes), defina a meta de ${metaSessoes} sessões (${formatBRL(metaFaturamento, 0)}) e alinhe o bônus de ancoragem com a equipe.`,
          canal: "Gestão Interna",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "operacional"),
        },
        {
          dia: "D-12",
          data: addDaysFormatted(baseDate, -12),
          titulo: "Treinamento clínico e script de recepção",
          descricao: `Treine o discurso de valor do ${equipamentoNome} focando nos diferenciais: ${playbook.diferenciaisVenda[0]}. Prepare a resposta padrão para a principal objeção ("${playbook.objecaoPrincipal}").`,
          canal: "Equipe / Clínica",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "clinico"),
        },
        {
          dia: "D-10",
          data: addDaysFormatted(baseDate, -10),
          titulo: "Teaser de mistério nos Stories + segmentação da base",
          descricao: `Publique 3 stories de bastidores ("Algo grande está chegando na ${clinica}") sem revelar tudo ainda. ${getBasePacientesAdvice(briefing.basePacientes)}`,
          canal: "Instagram + WhatsApp",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "marketing"),
        },
        {
          dia: "D-8",
          data: addDaysFormatted(baseDate, -8),
          titulo: "Gravação do pacote de conteúdo de estreia",
          descricao: `Grave em 1 único bloco os 3 Reels principais e fotos da ${profissional} com o ${equipamentoNome} na sala pronta. Isso garante constância durante toda a semana de lançamento.`,
          canal: "Produção de Conteúdo",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "marketing"),
        },
      ],
    },
    {
      fase: "Fase 2",
      titulo: "Revelação, Educação & Lista VIP",
      periodoLabel: "D-7 a D-1 (Antecipação)",
      dataInicio: addDaysFormatted(baseDate, -7),
      dataFim: addDaysFormatted(baseDate, -1),
      objetivo:
        "Revelar oficialmente a nova tecnologia, educar sobre os benefícios práticos e construir demanda represada na Lista VIP.",
      acoes: [
        {
          dia: "D-7",
          data: addDaysFormatted(baseDate, -7),
          titulo: `Revelação oficial do ${equipamentoNome} no feed`,
          descricao: `Publique o Reels principal apresentando a chegada do ${equipamentoNome} à ${clinica} em ${cidade}, destacando ${procedimentoPrincipal} e convidando para a Lista VIP.`,
          canal: "Instagram (Reels)",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "marketing"),
        },
        {
          dia: "D-5",
          data: addDaysFormatted(baseDate, -5),
          titulo: "Disparo do Convite Lista VIP para pacientes atuais",
          descricao:
            "Envie o Script 1 de WhatsApp para pacientes da base oferecendo acesso antecipado à agenda de estreia antes da divulgação aberta.",
          canal: "WhatsApp",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
        {
          dia: "D-3",
          data: addDaysFormatted(baseDate, -3),
          titulo: "Quebra de objeções + ativação de mídia/parcerias",
          descricao: `Publique o Carrossel educativo respondendo "${playbook.objecaoPrincipal}" e ative os anúncios locais (${VERBA_LABELS[briefing.verbaTrafego]}) ou parcerias no bairro.`,
          canal: "Instagram + Tráfego",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "marketing"),
        },
        {
          dia: "D-1",
          data: addDaysFormatted(baseDate, -1),
          titulo: "Confirmação 100% da agenda e contagem regressiva",
          descricao:
            "Confirme todas as pacientes agendadas com lembrete cordial (localização + orientações prévias) e faça contagem regressiva nos Stories informando as últimas vagas.",
          canal: "WhatsApp + Stories",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
      ],
    },
    {
      fase: "Fase 3",
      titulo: "Semana de Lançamento & Conversão",
      periodoLabel: "D1 a D7 (Execução do Lançamento)",
      dataInicio: addDaysFormatted(baseDate, 0),
      dataFim: addDaysFormatted(baseDate, 6),
      objetivo:
        "Converter o pico de interesse em avaliações realizadas, pacotes fechados e prova social real da nova tecnologia.",
      acoes: [
        {
          dia: "D1 (Dia D)",
          data: addDaysFormatted(baseDate, 0),
          titulo: acaoDiaD.titulo,
          descricao: acaoDiaD.descricao,
          canal: "Clínica + WhatsApp",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "clinico"),
        },
        {
          dia: "D2",
          data: addDaysFormatted(baseDate, 1),
          titulo: "Cobertura de bastidores e prova social em tempo real",
          descricao: `Mostre a movimentação da clínica, feedbacks espontâneos (sempre respeitando normas éticas) e bastidores do ${equipamentoNome} operando. Pessoas compram onde percebem movimento.`,
          canal: "Instagram (Stories)",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "marketing"),
        },
        {
          dia: "D4",
          data: addDaysFormatted(baseDate, 3),
          titulo: "Repescagem de interessadas que chamaram no Direct/WhatsApp",
          descricao:
            "Recontate todas as pessoas que perguntaram preço ou interagiram nas enquetes mas ainda não agendaram, usando o Script 3 de Follow-up.",
          canal: "WhatsApp + Direct",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
        {
          dia: "D7",
          data: addDaysFormatted(baseDate, 6),
          titulo: "Encerramento oficial da condição de estreia",
          descricao:
            "Comunique nos Stories e na Lista VIP que a condição especial de lançamento encerra hoje às 19h. A escassez real costuma gerar 30% a 40% dos fechamentos da semana.",
          canal: "Instagram + WhatsApp",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
      ],
    },
    {
      fase: "Fase 4",
      titulo: "Pós-Lançamento, Indicação & Escala",
      periodoLabel: "D8 a D30 (Consolidação)",
      dataInicio: addDaysFormatted(baseDate, 7),
      dataFim: addDaysFormatted(baseDate, 29),
      objetivo:
        "Transformar as primeiras pacientes em promotoras da marca, vender protocolos combinados e manter a agenda do equipamento cheia todos os meses.",
      acoes: [
        {
          dia: "D10",
          data: addDaysFormatted(baseDate, 9),
          titulo: "Follow-up de pós-procedimento + coleta de depoimento",
          descricao:
            "Envie mensagem de cuidado 3 a 7 dias após a sessão perguntando como a paciente está se sentindo. Ao receber elogio, peça permissão para compartilhar o relato (ou avaliação no Google).",
          canal: "WhatsApp + Google",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
        {
          dia: "D15",
          data: addDaysFormatted(baseDate, 14),
          titulo: "Campanha 'Indique uma Amiga' (Member Get Member)",
          descricao: `Ofereça um mimo especial (ex.: upgrade ou desconto na próxima manutenção) para cada paciente da 1ª turma do ${equipamentoNome} que indicar uma amiga que fechar protocolo.`,
          canal: "WhatsApp",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "comercial"),
        },
        {
          dia: "D21",
          data: addDaysFormatted(baseDate, 20),
          titulo: "Lançamento de combos com outros procedimentos da clínica",
          descricao: `Crie 2 protocolos combinados integrando o ${equipamentoNome} a outros serviços que já vendem bem na ${clinica}, aumentando o ticket médio por paciente.`,
          canal: "Consultório + Instagram",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "clinico"),
        },
        {
          dia: "D30",
          data: addDaysFormatted(baseDate, 29),
          titulo: "Revisão de resultados e agenda do Mês 2",
          descricao: `Revise os números do mês (meta: ${metaSessoes} sessões / ${formatBRL(metaFaturamento, 0)}), identifique qual conteúdo/canal trouxe mais vendas e agende o próximo "Day" temático para o mês seguinte.`,
          canal: "Gestão Interna",
          responsavel: getResponsavel(briefing.tamanhoEquipe, "operacional"),
        },
      ],
    },
  ];

  // Scripts prontos de WhatsApp 100% preenchidos
  const scriptsWhatsapp = [
    {
      momento: "D-5 • Convite Lista VIP (Base Atual)",
      titulo: "Acesso antecipado para pacientes da clínica",
      mensagem: `Olá, [Nome]! Tudo bem? Aqui é da ${clinica} (${profissional}). ✨\n\nEstou passando em primeira mão para nossas pacientes especiais porque acabamos de trazer para ${cidade} o ${equipamentoNome} — uma tecnologia incrível para ${procedimentoPrincipal.toLowerCase()}.\n\nAntes de abrirmos a agenda para o público geral no dia ${addDaysFullBR(baseDate, 0)}, reservamos algumas vagas com condição exclusiva de lançamento + ${playbook.bonusAncoragem.toLowerCase()}.\n\nQuer que eu te envie os horários disponíveis dessa lista VIP?`,
    },
    {
      momento: "D1 • Abertura Oficial de Agenda",
      titulo: "Anúncio das vagas de estreia",
      mensagem: `Oi, [Nome]! Chegou o grande dia aqui na ${clinica}! 🎉\n\nAbrimos oficialmente a agenda do ${equipamentoNome} (${FORMATO_LABELS[briefing.formatoLancamento]}). Como as sessões são personalizadas pela ${profissional}, temos vagas limitadas nesta semana de estreia com condição diferenciada para fechamento de protocolo.\n\nQual período fica melhor para você: manhã ou tarde?`,
    },
    {
      momento: "D4 • Follow-up de Leads Interessados",
      titulo: "Retomada elegante sem parecer insistente",
      mensagem: `Olá, [Nome]! Vi que você demonstrou interesse no ${equipamentoNome} aqui na ${clinica}. 😊\n\nSó passando para te avisar com carinho que estamos entrando nos últimos dias da condição especial de lançamento. Se ficou alguma dúvida sobre como funciona para o seu caso (ou valores de pacote), pode me mandar aqui que te explico rapidinho!`,
    },
    {
      momento: "D10 • Pós-Sessão + Indicação",
      titulo: "Encantamento e ativação de indicações",
      mensagem: `Oi, [Nome]! Tudo bem? Passando para saber como você está se sentindo após sua sessão com o ${equipamentoNome} aqui na ${clinica}! 💛\n\nSeu feedback é muito importante para nós. Inclusive, estamos com uma ação especial de agradecimento: se você indicar uma amiga para conhecer a tecnologia este mês, vocês duas ganham um mimo exclusivo na próxima visita!`,
    },
  ];

  // Ideias de conteúdo (as 4 do equipamento + 2 sob medida para o lançamento da clínica)
  const ideiasConteudo = [
    ...playbook.ideiasConteudo,
    {
      formato: "Reels" as const,
      titulo: `Por que a ${clinica} escolheu investir no ${equipamentoNome}`,
      gancho: `A história por trás da nossa nova tecnologia em ${cidade}.`,
      roteiroCurto: `${profissional} fala direto para a câmera (40s) explicando qual queixa das pacientes motivou a escolha do ${equipamentoNome} e convida para conhecer de perto.`,
      cta: `Siga ${insta} e clique no link da bio para agendar sua avaliação.`,
    },
    {
      formato: "Stories" as const,
      titulo: "Últimas vagas da semana inaugural (Gatilho de Escassez)",
      gancho: "Restam apenas [X] horários com a condição especial de lançamento.",
      roteiroCurto:
        "Mostre a agenda preenchida (sem expor nomes), relembre o bônus de estreia e coloque o link direto do WhatsApp.",
      cta: "Toque aqui e garanta um dos últimos horários.",
    },
  ];

  const planoTrafego = buildTrafficPlan(briefing, equipamentoNome, procedimentoPrincipal);

  const checklistProntidao = [
    {
      categoria: "Clínica & Operação",
      itens: [
        `Equipamento ${equipamentoNome} instalado, testado e com protocolo de biossegurança pronto`,
        "Termo de consentimento, ficha de anamnese e orientações pós-procedimento impressos",
        "Tabela de preços, condições de parcelamento e bônus de lançamento definidos",
        "Sala preparada para fotos/vídeos com boa iluminação e identidade visual organizada",
      ],
    },
    {
      categoria: "Comercial & Atendimento",
      itens: [
        "Equipe alinhada sobre os 3 diferenciais do equipamento e respostas para objeções",
        "Lista de pacientes atuais segmentada no WhatsApp para disparo VIP",
        "Link de agendamento rápido e mensagem automática de boas-vindas configurados",
        "Controle simples de leads (planilha ou CRM) para não perder nenhum contato",
      ],
    },
    {
      categoria: "Marketing & Autoridade",
      itens: [
        `Bio do Instagram (${insta}) atualizada destacando a nova tecnologia e link do WhatsApp`,
        "Destaques novos criados nos Stories com o nome da tecnologia/tratamento",
        "Pelo menos 3 Reels e 2 Carrosséis produzidos antes do Dia D",
        "Link de avaliação no Google Meu Negócio pronto para enviar às primeiras pacientes",
      ],
    },
  ];

  const metaLeadsMes = Math.max(30, Math.round(metaSessoes * 2.5));
  const metaLeadsSemana = Math.ceil(metaLeadsMes / 4);
  const metaLeadsDia = Math.max(2, Math.ceil(metaLeadsMes / 22));
  const metaAvaliacoesMes = Math.max(metaSessoes, Math.ceil(metaSessoes / 0.6));
  const metaAvaliacoesSemana = Math.ceil(metaAvaliacoesMes / 4);
  const metaSessoesSemana = Math.ceil(metaSessoes / 4);
  const metaSessoesDia =
    metaSessoes >= 22 ? `${Math.ceil(metaSessoes / 22)} por dia útil` : `${metaSessoesSemana} por semana`;
  const metaIndicacoesMes = Math.max(5, Math.round(metaSessoes * 0.25));

  const kpisAcompanhamento = [
    {
      etapaFunil: "1. Atração & Captação",
      metrica: "Novas interessadas captadas (Leads)",
      metaSugerida: `${metaLeadsMes} contatos no mês`,
      ritmoDiario: `${metaLeadsDia} a ${metaLeadsDia + 1} contatos/dia útil`,
      ritmoSemanal: `${metaLeadsSemana} contatos/semana`,
      comoMedir:
        "Some diariamente quantas pessoas chamaram no WhatsApp, Direct ou responderam às listas sobre o equipamento.",
      acaoSeAbaixo:
        "Dispare o Script 1 para a base antiga nos horários de menor movimento e publique um Story com enquete + link direto.",
    },
    {
      etapaFunil: "2. Agendamento",
      metrica: "Avaliações / Consultas agendadas",
      metaSugerida: `${metaAvaliacoesMes} avaliações (≥ 40% dos leads)`,
      ritmoDiario: `${Math.max(1, Math.ceil(metaAvaliacoesMes / 22))} agendamento(s)/dia útil`,
      ritmoSemanal: `${metaAvaliacoesSemana} avaliações/semana`,
      comoMedir:
        "Divida o total de avaliações marcadas pelo total de interessadas que entraram em contato no dia.",
      acaoSeAbaixo:
        "Reduza o tempo de resposta no WhatsApp para menos de 15 min e envie 2 opções prontas de horário (manhã ou tarde).",
    },
    {
      etapaFunil: "3. Conversão / Vendas",
      metrica: "Sessões ou protocolos fechados",
      metaSugerida: `${metaSessoes} sessões no 1º mês`,
      ritmoDiario: metaSessoesDia,
      ritmoSemanal: `${metaSessoesSemana} sessões/semana`,
      comoMedir:
        "Registre no Diário de Bordo quantas vendas foram fechadas no dia e acompanhe o acumulado frente à meta.",
      acaoSeAbaixo:
        "Use o Script 3 de follow-up em quem já avaliou e ancore o pacote de 3 sessões com o bônus exclusivo de estreia.",
    },
    {
      etapaFunil: "4. Receita Gerada",
      metrica: `Faturamento com ${equipamentoNome}`,
      metaSugerida: formatBRL(metaFaturamento, 0),
      ritmoDiario: `${formatBRL(metaFaturamento / 22, 0)}/dia útil (média)`,
      ritmoSemanal: `${formatBRL(metaFaturamento / 4, 0)}/semana`,
      comoMedir: `${metaSessoes} sessões × ticket médio base de ${formatBRL(ticket, 0)}.`,
      acaoSeAbaixo:
        "Priorize a apresentação da Oferta Principal (pacote completo) e condições de parcelamento antes da sessão avulsa.",
    },
    {
      etapaFunil: "5. Multiplicação",
      metrica: "Indicações & Prova social (Depoimentos)",
      metaSugerida: `${metaIndicacoesMes} indicações no mês`,
      ritmoDiario: "1 convite pós-sessão por atendimento",
      ritmoSemanal: `${Math.max(1, Math.ceil(metaIndicacoesMes / 4))} indicações/semana`,
      comoMedir:
        "Conte quantas pacientes atendidas indicaram uma amiga ou deixaram avaliação/depoimento após a sessão.",
      acaoSeAbaixo:
        "Envie o Script 4 (Pós-Sessão) 3 dias após o procedimento oferecendo o mimo de indicação para amiga.",
    },
  ];

  return {
    versao: 1,
    geradoEm: new Date().toISOString(),
    equipamentoSlug: equipmentSlug,
    equipamentoNome,
    equipamentoCategoria: playbook.categoriaMarketing,
    resumoExecutivo: {
      posicionamento: `${tomPublico}${diferencialExtra}`,
      promessaCentral: playbook.promessaPrincipal,
      publicoAlvo: `${PUBLICO_LABELS[briefing.perfilPublico]} — atuação em ${cidade}. Foco prioritário em: ${procedimentosSelecionados.join(", ")}.`,
      metaFaturamentoMes1: metaFaturamento,
      metaSessoesMes1: metaSessoes,
      ticketSugerido: ticket,
      formatoEscolhidoLabel: FORMATO_LABELS[briefing.formatoLancamento],
    },
    ofertasSugeridas,
    cronograma,
    ideiasConteudo,
    scriptsWhatsapp,
    planoTrafego,
    checklistProntidao,
    kpisAcompanhamento,
  };
}
