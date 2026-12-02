export interface RoiInputs {
  clienteNome: string;
  vendedorNome: string;
  dataSimulacao: string; // YYYY-MM-DD
  equipamentoSlug: string;
  equipamentoNome: string;
  valorEquipamento: number;
  valorEntrada: number;
  numeroParcelas: number;
  valorParcela: number;
  parcelaManual: boolean;
  valorSessao: number;
  custoPorSessao: number;
  sessoesPorMes: number;
  custoFixoMensal: number;
}

export interface RoiMesFluxo {
  mes: number;
  label: string;
  receitaOperacional: number;
  parcela: number;
  fluxoLiquido: number;
  fluxoAcumulado: number;
  retornoOperacionalAcumulado: number;
  parcelasQuitadas: boolean;
}

export interface RoiResult {
  margemPorSessao: number;
  faturamentoBrutoMensal: number;
  custoVariavelMensal: number;
  receitaOperacionalMensal: number;
  lucroLiquidoMensalComParcela: number;
  lucroLiquidoMensalPosQuitacao: number;
  investimentoTotalReal: number;
  valorFinanciado: number;
  valorParcelaEfetiva: number;
  roiSobreParcelaPercent: number | null;
  multiplicadorParcela: number | null;
  sessoesParaPagarParcela: number | null;
  sessoesExatasParcela: number | null;
  mesesPaybackOperacional: number | null;
  mesesPaybackArredondado: number | null;
  mesCaixaPositivo: number | null;
  sessoesTotaisPayback: number | null;
  dataPaybackEstimada: string | null;
  dataQuitacaoParcelas: string | null;
  faturamentoAnual: number;
  resultadoOperacionalAnual: number;
  resultadoLiquidoAnualPosParcelas: number;
  percentualPagoEm12Meses: number;
  fluxoMensal: RoiMesFluxo[];
  viavel: boolean;
  parcelaSePagaSozinha: boolean;
}

const MESES_PT = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

const MESES_PT_COMPLETO = [
  "Janeiro",
  "Fevereiro",
  "Março",
  "Abril",
  "Maio",
  "Junho",
  "Julho",
  "Agosto",
  "Setembro",
  "Outubro",
  "Novembro",
  "Dezembro",
];

export function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatIsoDateBR(isoDate: string): string {
  if (!isoDate) return "";
  const parts = isoDate.split("-");
  if (parts.length !== 3) return isoDate;
  const [y, m, d] = parts;
  return `${d}/${m}/${y}`;
}

export function addMonthsFormatted(isoDate: string, monthsToAdd: number, fullMonth = false): string {
  const parts = isoDate.split("-").map(Number);
  const baseDate =
    parts.length === 3 && !parts.some(Number.isNaN)
      ? new Date(parts[0], parts[1] - 1, parts[2])
      : new Date();
  const target = new Date(baseDate.getFullYear(), baseDate.getMonth() + monthsToAdd, 1);
  const monthName = fullMonth
    ? MESES_PT_COMPLETO[target.getMonth()]
    : MESES_PT[target.getMonth()];
  return `${monthName}/${target.getFullYear()}`;
}

export function formatBRL(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return "R$ 0,00";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export function formatPercent(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return "0%";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}%`;
}

export function computeParcelaAutomatica(
  valorEquipamento: number,
  valorEntrada: number,
  numeroParcelas: number
): number {
  const parcelas = Math.max(1, Math.round(numeroParcelas));
  const saldo = Math.max(0, valorEquipamento - Math.max(0, valorEntrada));
  return Math.round((saldo / parcelas) * 100) / 100;
}

export function calculateRoi(inputs: RoiInputs): RoiResult {
  const valorEquipamento = Math.max(0, inputs.valorEquipamento || 0);
  const valorEntrada = Math.max(0, Math.min(inputs.valorEntrada || 0, valorEquipamento));
  const numeroParcelas = Math.max(1, Math.round(inputs.numeroParcelas || 1));

  const valorParcelaEfetiva = inputs.parcelaManual
    ? Math.max(0, inputs.valorParcela || 0)
    : computeParcelaAutomatica(valorEquipamento, valorEntrada, numeroParcelas);

  const valorFinanciado = valorParcelaEfetiva * numeroParcelas;
  const investimentoTotalReal = valorEntrada + valorFinanciado;

  const valorSessao = Math.max(0, inputs.valorSessao || 0);
  const custoPorSessao = Math.max(0, inputs.custoPorSessao || 0);
  const sessoesPorMes = Math.max(0, Math.round(inputs.sessoesPorMes || 0));
  const custoFixoMensal = Math.max(0, inputs.custoFixoMensal || 0);

  const margemPorSessao = valorSessao - custoPorSessao;
  const faturamentoBrutoMensal = valorSessao * sessoesPorMes;
  const custoVariavelMensal = custoPorSessao * sessoesPorMes;
  const receitaOperacionalMensal = margemPorSessao * sessoesPorMes - custoFixoMensal;

  const lucroLiquidoMensalComParcela = receitaOperacionalMensal - valorParcelaEfetiva;
  const lucroLiquidoMensalPosQuitacao = receitaOperacionalMensal;

  const roiSobreParcelaPercent =
    valorParcelaEfetiva > 0
      ? ((receitaOperacionalMensal - valorParcelaEfetiva) / valorParcelaEfetiva) * 100
      : null;

  const multiplicadorParcela =
    valorParcelaEfetiva > 0 ? receitaOperacionalMensal / valorParcelaEfetiva : null;

  const necessidadeMensalParcela = valorParcelaEfetiva + custoFixoMensal;
  const sessoesExatasParcela =
    margemPorSessao > 0 ? necessidadeMensalParcela / margemPorSessao : null;
  const sessoesParaPagarParcela =
    sessoesExatasParcela !== null ? Math.ceil(sessoesExatasParcela) : null;

  // Payback operacional: quantos meses de receita operacional igualam o investimento total
  const mesesPaybackOperacional =
    receitaOperacionalMensal > 0 && investimentoTotalReal > 0
      ? investimentoTotalReal / receitaOperacionalMensal
      : null;
  const mesesPaybackArredondado =
    mesesPaybackOperacional !== null ? Math.ceil(mesesPaybackOperacional) : null;

  const sessoesTotaisPayback =
    margemPorSessao > 0 && investimentoTotalReal > 0 && mesesPaybackOperacional !== null
      ? Math.ceil((investimentoTotalReal + custoFixoMensal * mesesPaybackOperacional) / margemPorSessao)
      : margemPorSessao > 0 && investimentoTotalReal > 0
      ? Math.ceil(investimentoTotalReal / margemPorSessao)
      : null;

  // Simulação mês a mês de fluxo de caixa (para identificar quando o saldo líquido acumulado zera)
  const horizonte = Math.min(120, Math.max(numeroParcelas + 6, mesesPaybackArredondado ?? 0, 24));
  const fluxoMensal: RoiMesFluxo[] = [];
  let saldoAcumulado = -valorEntrada;
  let retornoOperacionalAcumulado = 0;
  let mesCaixaPositivo: number | null = null;

  for (let m = 1; m <= horizonte; m++) {
    const parcela = m <= numeroParcelas ? valorParcelaEfetiva : 0;
    const fluxoLiquido = receitaOperacionalMensal - parcela;
    saldoAcumulado += fluxoLiquido;
    retornoOperacionalAcumulado += receitaOperacionalMensal;

    if (mesCaixaPositivo === null && saldoAcumulado >= 0 && investimentoTotalReal > 0) {
      mesCaixaPositivo = m;
    }

    fluxoMensal.push({
      mes: m,
      label: addMonthsFormatted(inputs.dataSimulacao, m),
      receitaOperacional: receitaOperacionalMensal,
      parcela,
      fluxoLiquido,
      fluxoAcumulado: saldoAcumulado,
      retornoOperacionalAcumulado,
      parcelasQuitadas: m >= numeroParcelas,
    });
  }

  if (mesCaixaPositivo === null && receitaOperacionalMensal > 0 && investimentoTotalReal > 0) {
    const saldoAposParcelas =
      -valorEntrada + (receitaOperacionalMensal - valorParcelaEfetiva) * numeroParcelas;
    if (saldoAposParcelas >= 0) {
      mesCaixaPositivo = 1;
    } else {
      mesCaixaPositivo = numeroParcelas + Math.ceil(-saldoAposParcelas / receitaOperacionalMensal);
    }
  }

  // Se o fluxo operacional mensal for maior que a parcela mas houver entrada,
  // mesCaixaPositivo mostra quando a entrada foi recuperada; já mesesPaybackArredondado mostra quando o valor total do equipamento se paga.
  // Se o fluxo operacional for menor que a parcela, só se paga após quitar parcelas (mesCaixaPositivo).
  const mesPaybackEfetivo =
    receitaOperacionalMensal <= 0
      ? null
      : receitaOperacionalMensal >= valorParcelaEfetiva
      ? mesesPaybackArredondado
      : mesCaixaPositivo;

  const dataPaybackEstimada =
    mesPaybackEfetivo !== null
      ? addMonthsFormatted(inputs.dataSimulacao, mesPaybackEfetivo, true)
      : null;

  const dataQuitacaoParcelas = addMonthsFormatted(inputs.dataSimulacao, numeroParcelas, true);

  const faturamentoAnual = faturamentoBrutoMensal * 12;
  const resultadoOperacionalAnual = receitaOperacionalMensal * 12;
  const parcelasAno1 = valorParcelaEfetiva * Math.min(12, numeroParcelas);
  const resultadoLiquidoAnualPosParcelas = resultadoOperacionalAnual - parcelasAno1;

  const percentualPagoEm12Meses =
    investimentoTotalReal > 0
      ? Math.min(999, Math.max(0, (resultadoOperacionalAnual / investimentoTotalReal) * 100))
      : 0;

  return {
    margemPorSessao,
    faturamentoBrutoMensal,
    custoVariavelMensal,
    receitaOperacionalMensal,
    lucroLiquidoMensalComParcela,
    lucroLiquidoMensalPosQuitacao,
    investimentoTotalReal,
    valorFinanciado,
    valorParcelaEfetiva,
    roiSobreParcelaPercent,
    multiplicadorParcela,
    sessoesParaPagarParcela,
    sessoesExatasParcela,
    mesesPaybackOperacional,
    mesesPaybackArredondado: mesPaybackEfetivo,
    mesCaixaPositivo,
    sessoesTotaisPayback,
    dataPaybackEstimada,
    dataQuitacaoParcelas,
    faturamentoAnual,
    resultadoOperacionalAnual,
    resultadoLiquidoAnualPosParcelas,
    percentualPagoEm12Meses,
    fluxoMensal,
    viavel: receitaOperacionalMensal > 0,
    parcelaSePagaSozinha: receitaOperacionalMensal >= valorParcelaEfetiva && valorParcelaEfetiva > 0,
  };
}
