import { useQuery } from "@tanstack/react-query";
import { api } from "./cliente";
import { CHAVE_DOS_MEMBROS } from "./membros";
import type { AniversarianteResponse } from "./tipos/aniversariantes";
import type { Guid } from "./tipos/comum";

// O mês vai sempre explícito (1 a 12): o Início e a página pedem a mesma chave
// para o mês atual e dividem o mesmo cache.
export type FiltrosDosAniversariantes = {
  mes: number;
  igrejaId: Guid | null;
};

// Dentro de ["membros"]: cadastrar, editar ou desativar um membro invalida os
// aniversariantes junto, sem ninguém precisar lembrar desta chave.
export function chaveDosAniversariantes(filtros: FiltrosDosAniversariantes) {
  return [...CHAVE_DOS_MEMBROS, "aniversariantes", filtros] as const;
}

// GET /api/membros/aniversariantes?mes=&igrejaId=
export async function listarAniversariantes(
  filtros: FiltrosDosAniversariantes,
  sinal: AbortSignal,
): Promise<readonly AniversarianteResponse[]> {
  const resposta = await api.get<AniversarianteResponse[]>(
    "/api/membros/aniversariantes",
    { params: filtros, signal: sinal },
  );

  return resposta.data;
}

export function useAniversariantes(filtros: FiltrosDosAniversariantes) {
  return useQuery({
    queryKey: chaveDosAniversariantes(filtros),
    queryFn: ({ signal }) => listarAniversariantes(filtros, signal),
  });
}
