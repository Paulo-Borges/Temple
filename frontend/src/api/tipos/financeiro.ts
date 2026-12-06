import type { DataHoraIso, DataIso, Guid } from "./comum";
import type {
  CategoriaDespesa,
  FormaPagamento,
  NaturezaLancamento,
  TipoLancamento,
} from "./enums";

// GET /api/lancamentos (paginado) e /api/lancamentos/{id}
export type LancamentoResponse = {
  id: Guid;
  igrejaId: Guid;
  tipo: TipoLancamento;
  natureza: NaturezaLancamento;
  membroId: Guid | null;
  nomeDoMembro: string | null;
  categoria: CategoriaDespesa | null;
  data: DataIso;
  // decimal no C#, number aqui: o JSON traz o valor exato, com até 2 casas.
  valor: number;
  formaPagamento: FormaPagamento;
  descricao: string | null;
  registradoPorId: Guid;
  registradoPorNome: string;
  registradoEm: DataHoraIso;
  estornado: boolean;
  motivoDoEstorno: string | null;
  estornadoPorId: Guid | null;
  estornadoPorNome: string | null;
  estornadoEm: DataHoraIso | null;
};

// Os quatro POSTs de cadastro, um por tipo.

export type CriarDizimoRequest = {
  igrejaId: Guid;
  membroId: Guid;
  data: DataIso;
  valor: number;
  formaPagamento: FormaPagamento;
  observacao: string | null;
};

// Sem membro, a oferta é anônima.
export type CriarOfertaRequest = {
  igrejaId: Guid;
  membroId: Guid | null;
  data: DataIso;
  valor: number;
  formaPagamento: FormaPagamento;
  observacao: string | null;
};

export type CriarOutraEntradaRequest = {
  igrejaId: Guid;
  data: DataIso;
  valor: number;
  formaPagamento: FormaPagamento;
  descricao: string;
};

export type CriarDespesaRequest = {
  igrejaId: Guid;
  categoria: CategoriaDespesa;
  data: DataIso;
  valor: number;
  formaPagamento: FormaPagamento;
  descricao: string;
};

// POST /api/lancamentos/{id}/estornar
export type EstornarLancamentoRequest = {
  motivo: string;
};

// GET /api/relatorios-financeiros/mensal: SaldoFinal = SaldoAnterior + Entradas - Saídas.
export type TotalPorTipoResponse = {
  tipo: TipoLancamento;
  total: number;
};

export type TotalPorCategoriaResponse = {
  categoria: CategoriaDespesa;
  total: number;
};

export type RelatorioMensalResponse = {
  igrejaId: Guid;
  nomeDaIgreja: string;
  ano: number;
  mes: number;
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
  entradasPorTipo: readonly TotalPorTipoResponse[];
  saidasPorCategoria: readonly TotalPorCategoriaResponse[];
};

// GET /api/relatorios-financeiros/consolidado: a matriz com as filiais.
export type ResumoDaIgrejaResponse = {
  igrejaId: Guid;
  nomeDaIgreja: string;
  ehMatriz: boolean;
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
};

export type RelatorioConsolidadoResponse = {
  matrizId: Guid;
  nomeDaMatriz: string;
  ano: number;
  mes: number;
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
  igrejas: readonly ResumoDaIgrejaResponse[];
};

// GET /api/fechamentos, POST /fechar e POST /reabrir
export type FechamentoResponse = {
  id: Guid;
  igrejaId: Guid;
  ano: number;
  mes: number;
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
  fechadoPorId: Guid;
  fechadoPorNome: string;
  fechadoEm: DataHoraIso;
  reaberto: boolean;
  motivoDaReabertura: string | null;
  reabertoPorId: Guid | null;
  reabertoPorNome: string | null;
  reabertoEm: DataHoraIso | null;
};

export type FecharMesRequest = {
  igrejaId: Guid;
  ano: number;
  mes: number;
};

export type ReabrirMesRequest = {
  igrejaId: Guid;
  ano: number;
  mes: number;
  motivo: string;
};
