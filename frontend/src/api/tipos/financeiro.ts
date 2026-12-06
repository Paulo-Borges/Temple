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
