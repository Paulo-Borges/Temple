import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { dataAteHoje, textoObrigatorio, textoOpcional } from "./esquemasComuns";
import { lerReais } from "./formatos";
import { pedirPdf } from "./pdf";
import type { ArquivoPdf } from "./pdf";
import type { DataIso, Guid, PaginaResponse } from "./tipos/comum";
import {
  CATEGORIAS_DE_DESPESA,
  FORMAS_DE_PAGAMENTO,
  ROTULOS_DE_CATEGORIA,
} from "./tipos/enums";
import type { TipoLancamento } from "./tipos/enums";
import type {
  CriarDespesaRequest,
  CriarDizimoRequest,
  CriarOfertaRequest,
  CriarOutraEntradaRequest,
  EstornarLancamentoRequest,
  LancamentoResponse,
} from "./tipos/financeiro";

export const TAMANHO_DA_PAGINA_DE_LANCAMENTOS = 20;

// Os filtros de GET /api/lancamentos. O null é "sem filtro".
export type FiltrosDosLancamentos = {
  igrejaId: Guid | null;
  de: DataIso | null;
  ate: DataIso | null;
  tipo: TipoLancamento | null;
  incluirEstornados: boolean;
  pagina: number;
};

export const CHAVE_DOS_LANCAMENTOS = ["lancamentos"] as const;

export function chaveDaListaDeLancamentos(filtros: FiltrosDosLancamentos) {
  return [...CHAVE_DOS_LANCAMENTOS, "lista", filtros] as const;
}

export function chaveDoLancamento(id: Guid) {
  return [...CHAVE_DOS_LANCAMENTOS, id] as const;
}

// GET /api/lancamentos?igrejaId=&de=&ate=&tipo=&incluirEstornados=&pagina=&tamanhoPagina=
export async function listarLancamentos(
  filtros: FiltrosDosLancamentos,
  sinal: AbortSignal,
): Promise<PaginaResponse<LancamentoResponse>> {
  const resposta = await api.get<PaginaResponse<LancamentoResponse>>(
    "/api/lancamentos",
    {
      params: { ...filtros, tamanhoPagina: TAMANHO_DA_PAGINA_DE_LANCAMENTOS },
      signal: sinal,
    },
  );

  return resposta.data;
}

export function useLancamentos(filtros: FiltrosDosLancamentos) {
  return useQuery({
    queryKey: chaveDaListaDeLancamentos(filtros),
    queryFn: ({ signal }) => listarLancamentos(filtros, signal),
    placeholderData: keepPreviousData,
  });
}

// GET /api/lancamentos/{id}
export async function obterLancamento(
  id: Guid,
  sinal: AbortSignal,
): Promise<LancamentoResponse> {
  const resposta = await api.get<LancamentoResponse>(`/api/lancamentos/${id}`, {
    signal: sinal,
  });

  return resposta.data;
}

export function useLancamento(id: Guid) {
  return useQuery({
    queryKey: chaveDoLancamento(id),
    queryFn: ({ signal }) => obterLancamento(id, signal),
  });
}

// Os quatro cadastros: cada tipo tem a sua rota e o seu corpo.

export async function registrarDizimo(
  dados: CriarDizimoRequest,
): Promise<LancamentoResponse> {
  const resposta = await api.post<LancamentoResponse>(
    "/api/lancamentos/dizimos",
    dados,
  );

  return resposta.data;
}

export async function registrarOferta(
  dados: CriarOfertaRequest,
): Promise<LancamentoResponse> {
  const resposta = await api.post<LancamentoResponse>(
    "/api/lancamentos/ofertas",
    dados,
  );

  return resposta.data;
}

export async function registrarOutraEntrada(
  dados: CriarOutraEntradaRequest,
): Promise<LancamentoResponse> {
  const resposta = await api.post<LancamentoResponse>(
    "/api/lancamentos/outras-entradas",
    dados,
  );

  return resposta.data;
}

export async function registrarDespesa(
  dados: CriarDespesaRequest,
): Promise<LancamentoResponse> {
  const resposta = await api.post<LancamentoResponse>(
    "/api/lancamentos/despesas",
    dados,
  );

  return resposta.data;
}

// POST /api/lancamentos/{id}/estornar: devolve o lançamento já estornado.
export async function estornarLancamento(
  id: Guid,
  dados: EstornarLancamentoRequest,
): Promise<LancamentoResponse> {
  const resposta = await api.post<LancamentoResponse>(
    `/api/lancamentos/${id}/estornar`,
    dados,
  );

  return resposta.data;
}

// GET /api/lancamentos/{id}/recibo: o PDF, só para dízimo não estornado.
export function obterReciboDoDizimo(id: Guid): Promise<ArquivoPdf> {
  return pedirPdf("get", `/api/lancamentos/${id}/recibo`);
}

// O valor entra como texto ("1.234,56") e sai como number. O pipe só aceita o
// number positivo: o null de um texto fora do formato cai na mensagem do z.number.
const valorEmReais = z
  .string()
  .trim()
  .min(1, "Informe o valor.")
  .transform(lerReais)
  .pipe(
    z
      .number("Use o formato 1.234,56, com no máximo 2 casas.")
      .positive("O valor deve ser maior que zero."),
  );

// Os campos que os quatro tipos têm. O tamanho de 200 é o Lancamento.TamanhoMaximoDescricao.
const camposComuns = {
  igrejaId: z.string().min(1, "Escolha a igreja."),
  data: dataAteHoje("Informe a data."),
  valor: valorEmReais,
  formaPagamento: z
    .string()
    .pipe(z.enum(FORMAS_DE_PAGAMENTO, "Escolha a forma de pagamento.")),
};

// União discriminada: o campo tipo diz qual dos quatro formatos vale, e o Zod
// confere só os campos daquele tipo (e descarta os dos outros).
export const esquemaDoLancamento = z.discriminatedUnion("tipo", [
  z.object({
    tipo: z.literal("Dizimo"),
    ...camposComuns,
    membroId: z.string().min(1, "Escolha o membro."),
    observacao: textoOpcional(200),
  }),
  z.object({
    tipo: z.literal("Oferta"),
    ...camposComuns,
    // Sem membro, a oferta é anônima: o "" vira null.
    membroId: z.string().transform((id) => (id === "" ? null : id)),
    observacao: textoOpcional(200),
  }),
  z.object({
    tipo: z.literal("OutraEntrada"),
    ...camposComuns,
    descricao: textoObrigatorio("Informe a descrição.", 200),
  }),
  z.object({
    tipo: z.literal("Despesa"),
    ...camposComuns,
    categoria: z
      .string("Escolha a categoria.")
      .pipe(z.enum(CATEGORIAS_DE_DESPESA, "Escolha a categoria.")),
    descricao: textoObrigatorio("Informe a descrição.", 200),
  }),
]);

export type CamposDoLancamento = z.input<typeof esquemaDoLancamento>;
export type LancamentoValidado = z.output<typeof esquemaDoLancamento>;

// Começa como dízimo, o lançamento mais comum.
export const LANCAMENTO_EM_BRANCO: CamposDoLancamento = {
  tipo: "Dizimo",
  igrejaId: "",
  data: "",
  valor: "",
  formaPagamento: "",
  membroId: "",
  observacao: "",
};

// Cada tipo vai para a sua rota, com o seu corpo (sem o campo tipo).
export function registrarLancamento(
  dados: LancamentoValidado,
): Promise<LancamentoResponse> {
  switch (dados.tipo) {
    case "Dizimo":
      return registrarDizimo({
        igrejaId: dados.igrejaId,
        membroId: dados.membroId,
        data: dados.data,
        valor: dados.valor,
        formaPagamento: dados.formaPagamento,
        observacao: dados.observacao,
      });
    case "Oferta":
      return registrarOferta({
        igrejaId: dados.igrejaId,
        membroId: dados.membroId,
        data: dados.data,
        valor: dados.valor,
        formaPagamento: dados.formaPagamento,
        observacao: dados.observacao,
      });
    case "OutraEntrada":
      return registrarOutraEntrada({
        igrejaId: dados.igrejaId,
        data: dados.data,
        valor: dados.valor,
        formaPagamento: dados.formaPagamento,
        descricao: dados.descricao,
      });
    case "Despesa":
      return registrarDespesa({
        igrejaId: dados.igrejaId,
        categoria: dados.categoria,
        data: dados.data,
        valor: dados.valor,
        formaPagamento: dados.formaPagamento,
        descricao: dados.descricao,
      });
  }
}

// Espelho do EstornarLancamentoRequestValidator.cs (Lancamento.TamanhoMaximoMotivoDoEstorno).
export const esquemaDoEstorno = z.object({
  motivo: textoObrigatorio("Informe o motivo do estorno.", 500),
});

// O que identifica o lançamento: o membro, a categoria ou a descrição.
export function resumoDoLancamento(lancamento: LancamentoResponse): string {
  switch (lancamento.tipo) {
    case "Dizimo":
      return lancamento.nomeDoMembro === null
        ? "Membro"
        : lancamento.nomeDoMembro;
    case "Oferta":
      return lancamento.nomeDoMembro === null
        ? "Anônima"
        : lancamento.nomeDoMembro;
    case "OutraEntrada":
      return lancamento.descricao === null ? "" : lancamento.descricao;
    case "Despesa": {
      const categoria =
        lancamento.categoria === null
          ? ""
          : ROTULOS_DE_CATEGORIA[lancamento.categoria];

      return lancamento.descricao === null
        ? categoria
        : `${categoria} · ${lancamento.descricao}`;
    }
  }
}
