export type TamanhoEquipe = "solo" | "enxuta" | "estruturada";
export type PerfilPublico = "alto-padrao" | "intermediario" | "volume";
export type BasePacientes = "iniciando" | "ate-200" | "200-1000" | "mais-1000";
export type FormatoLancamento =
  | "open-day"
  | "semana-avaliacoes"
  | "lista-vip-digital"
  | "hibrido";
export type VerbaTrafego = "organico" | "ate-1000" | "1000-3000" | "acima-3000";

export interface LaunchBriefing {
  clinicaNome: string;
  profissionalNome: string;
  cidadeBairro: string;
  instagram: string;
  whatsapp: string;
  tamanhoEquipe: TamanhoEquipe;
  perfilPublico: PerfilPublico;
  basePacientes: BasePacientes;
  canaisAtivos: string[];
  procedimentosFoco: string[];
  dataLancamento: string; // YYYY-MM-DD
  formatoLancamento: FormatoLancamento;
  verbaTrafego: VerbaTrafego;
  ticketMedio: number;
  metaVendasMes1: number;
  diferencialClinica: string;
}

export interface LaunchOffer {
  titulo: string;
  tipo: string;
  descricao: string;
  precoReferencia: string;
  gatilho: string;
}

export interface LaunchActionItem {
  dia: string;
  data: string;
  titulo: string;
  descricao: string;
  canal: string;
  responsavel: string;
}

export interface LaunchPhase {
  fase: string;
  titulo: string;
  periodoLabel: string;
  dataInicio: string;
  dataFim: string;
  objetivo: string;
  acoes: LaunchActionItem[];
}

export interface LaunchContentIdea {
  formato: "Reels" | "Carrossel" | "Stories" | "Bastidores";
  titulo: string;
  gancho: string;
  roteiroCurto: string;
  cta: string;
}

export interface LaunchWhatsappScript {
  momento: string;
  titulo: string;
  mensagem: string;
}

export interface LaunchTrafficPlan {
  verbaLabel: string;
  estrategia: string;
  segmentacao: string;
  campanhas: {
    nome: string;
    objetivo: string;
    orcamentoSugerido: string;
    criativo: string;
  }[];
}

export interface GeneratedLaunchPlan {
  versao: number;
  geradoEm: string;
  equipamentoSlug: string;
  equipamentoNome: string;
  equipamentoCategoria: string;
  resumoExecutivo: {
    posicionamento: string;
    promessaCentral: string;
    publicoAlvo: string;
    metaFaturamentoMes1: number;
    metaSessoesMes1: number;
    ticketSugerido: number;
    formatoEscolhidoLabel: string;
  };
  ofertasSugeridas: LaunchOffer[];
  cronograma: LaunchPhase[];
  ideiasConteudo: LaunchContentIdea[];
  scriptsWhatsapp: LaunchWhatsappScript[];
  planoTrafego: LaunchTrafficPlan;
  checklistProntidao: {
    categoria: string;
    itens: string[];
  }[];
  kpisAcompanhamento: {
    metrica: string;
    metaSugerida: string;
    comoMedir: string;
    etapaFunil?: string;
    ritmoDiario?: string;
    ritmoSemanal?: string;
    acaoSeAbaixo?: string;
  }[];
}

export interface LaunchClientRecord {
  id: string;
  email: string;
  nome_cliente: string;
  clinica_nome: string | null;
  telefone: string | null;
  consultor_nome: string | null;
  numero_pedido: string | null;
  equipamentos_slugs: string[];
  data_compra: string | null;
  ativo?: boolean;
  ultimo_acesso_em?: string | null;
  created_at?: string;
}

export interface SavedLaunchPlanRecord {
  id: string;
  equipment_slug: string;
  launch_date: string | null;
  briefing_data: LaunchBriefing;
  generated_plan: GeneratedLaunchPlan;
  status: string;
  created_at?: string;
  updated_at?: string;
}
