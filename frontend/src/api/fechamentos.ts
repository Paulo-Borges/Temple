import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { textoObrigatorio } from "./esquemasComuns";
import { mesSeguinteA } from "./formatos";
import type { MesDoAno } from "./formatos";
import { CHAVE_DOS_LANCAMENTOS } from "./lancamentos";
import type { Guid } from "./tipos/comum";
import type {
  FechamentoResponse,
  FecharMesRequest,
  ReabrirMesRequest,
} from "./tipos/financeiro";

// Dentro de ["lancamentos"]: fechar ou reabrir invalida também os lançamentos,
// e a mensagem de mês fechado passa a valer na hora.
export function chaveDosFechamentos(igrejaId: Guid) {
  return [...CHAVE_DOS_LANCAMENTOS, "fechamentos", igrejaId] as const;
}

// GET /api/fechamentos?igrejaId=: do mais recente para o mais antigo, com os reabertos.
export async function listarFechamentos(
  igrejaId: Guid,
  sinal: AbortSignal,
): Promise<readonly FechamentoResponse[]> {
  const resposta = await api.get<FechamentoResponse[]>("/api/fechamentos", {
    params: { igrejaId },
    signal: sinal,
  });

  return resposta.data;
}

export function useFechamentos(igrejaId: Guid) {
  return useQuery({
    queryKey: chaveDosFechamentos(igrejaId),
    queryFn: ({ signal }) => listarFechamentos(igrejaId, signal),
  });
}

// POST /api/fechamentos/fechar: grava a "foto" dos totais do mês.
export async function fecharMes(
  dados: FecharMesRequest,
): Promise<FechamentoResponse> {
  const resposta = await api.post<FechamentoResponse>(
    "/api/fechamentos/fechar",
    dados,
  );

  return resposta.data;
}

// POST /api/fechamentos/reabrir: só o último mês fechado, com motivo (só o Pastor).
export async function reabrirMes(
  dados: ReabrirMesRequest,
): Promise<FechamentoResponse> {
  const resposta = await api.post<FechamentoResponse>(
    "/api/fechamentos/reabrir",
    dados,
  );

  return resposta.data;
}

// O fechamento que vale: o mais recente que não foi reaberto (a lista vem do
// mais recente para o mais antigo). Só ele pode ser reaberto.
export function ultimoFechamentoAtivo(
  fechamentos: readonly FechamentoResponse[],
): FechamentoResponse | null {
  const ativo = fechamentos.find((fechamento) => !fechamento.reaberto);

  return ativo === undefined ? null : ativo;
}

// O mês que a tela propõe fechar: o seguinte ao último fechamento que vale.
// Sem nenhum, o mês passado; a API diz qual é o próximo se não for esse.
export function mesParaFechar(
  fechamentos: readonly FechamentoResponse[],
  ultimoMesTerminado: MesDoAno,
): MesDoAno {
  const ativo = ultimoFechamentoAtivo(fechamentos);

  return ativo === null
    ? ultimoMesTerminado
    : mesSeguinteA({ ano: ativo.ano, mes: ativo.mes });
}

// Espelho do ReabrirMesRequestValidator.cs (FechamentoMensal.TamanhoMaximoMotivoDaReabertura).
export const esquemaDaReabertura = z.object({
  motivo: textoObrigatorio("Informe o motivo da reabertura.", 500),
});
