import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { statusDoErro } from "./erros";
import { dataAteHoje, textoObrigatorio, textoOpcional } from "./esquemasComuns";
import { formatarData } from "./formatos";
import { chaveDoMembro } from "./membros";
import type { DataIso, Guid } from "./tipos/comum";
import type { BatismoRequest, BatismoResponse } from "./tipos/registros";

// ["membros", id, "batismo"]: invalidar ["membros"] também marca o batismo como velho.
export function chaveDoBatismo(membroId: Guid) {
  return [...chaveDoMembro(membroId), "batismo"] as const;
}

// GET /api/membros/{membroId}/batismo. Aqui o 404 quer dizer "o membro ainda não
// tem batismo", e isso não é um erro da tela: vira null. (A tela só chega aqui
// depois de carregar o membro, então o 404 não é de um membro que não existe.)
export async function obterBatismo(
  membroId: Guid,
  sinal: AbortSignal,
): Promise<BatismoResponse | null> {
  try {
    const resposta = await api.get<BatismoResponse>(
      `/api/membros/${membroId}/batismo`,
      { signal: sinal },
    );

    return resposta.data;
  } catch (erro) {
    if (statusDoErro(erro) === 404) {
      return null;
    }

    throw erro;
  }
}

export function useBatismo(membroId: Guid) {
  return useQuery({
    queryKey: chaveDoBatismo(membroId),
    queryFn: ({ signal }) => obterBatismo(membroId, signal),
  });
}

// POST /api/membros/{membroId}/batismo
export async function registrarBatismo(
  membroId: Guid,
  dados: BatismoRequest,
): Promise<BatismoResponse> {
  const resposta = await api.post<BatismoResponse>(
    `/api/membros/${membroId}/batismo`,
    dados,
  );

  return resposta.data;
}

// PUT /api/membros/{membroId}/batismo: só enquanto não houver certificado (senão, 422).
export async function corrigirBatismo(
  membroId: Guid,
  dados: BatismoRequest,
): Promise<BatismoResponse> {
  const resposta = await api.put<BatismoResponse>(
    `/api/membros/${membroId}/batismo`,
    dados,
  );

  return resposta.data;
}

// Espelho do BatismoRequestValidator.cs e da regra do Batismo.cs. O esquema é
// criado por uma função porque uma das regras depende de um dado de fora do
// formulário: a data de nascimento do membro.
export function criarEsquemaDoBatismo(dataNascimento: DataIso) {
  return z.object({
    dataBatismo: dataAteHoje("Informe a data do batismo.").refine(
      (data) => data >= dataNascimento,
      `A data não pode ser anterior ao nascimento (${formatarData(dataNascimento)}).`,
    ),
    oficiante: textoObrigatorio("Informe o oficiante.", 150),
    local: textoOpcional(150),
  });
}

// O tipo sai do que a função devolve: ReturnType pega o esquema, e z.input/z.output os campos.
type EsquemaDoBatismo = ReturnType<typeof criarEsquemaDoBatismo>;
export type CamposDoBatismo = z.input<EsquemaDoBatismo>;
export type BatismoValidado = z.output<EsquemaDoBatismo>;

export const BATISMO_EM_BRANCO: CamposDoBatismo = {
  dataBatismo: "",
  oficiante: "",
  local: "",
};

export function camposDoBatismo(batismo: BatismoResponse): CamposDoBatismo {
  return {
    dataBatismo: batismo.dataBatismo,
    oficiante: batismo.oficiante,
    local: batismo.local === null ? "" : batismo.local,
  };
}
