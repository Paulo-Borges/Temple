import { useQuery } from "@tanstack/react-query";
import { api } from "./cliente";
import { CHAVE_DOS_LANCAMENTOS } from "./lancamentos";
import type { Guid } from "./tipos/comum";
import type {
  RelatorioConsolidadoResponse,
  RelatorioMensalResponse,
} from "./tipos/financeiro";

// Os dois relatórios pedem a igreja e o mês.
export type FiltrosDoRelatorio = {
  igrejaId: Guid;
  ano: number;
  mes: number;
};

// Dentro de ["lancamentos"]: lançar ou estornar marca os relatórios como velhos.
export function chaveDoRelatorioMensal(filtros: FiltrosDoRelatorio) {
  return [...CHAVE_DOS_LANCAMENTOS, "relatorio-mensal", filtros] as const;
}

export function chaveDoRelatorioConsolidado(filtros: FiltrosDoRelatorio) {
  return [...CHAVE_DOS_LANCAMENTOS, "relatorio-consolidado", filtros] as const;
}

// GET /api/relatorios-financeiros/mensal?igrejaId=&ano=&mes=
export async function obterRelatorioMensal(
  filtros: FiltrosDoRelatorio,
  sinal: AbortSignal,
): Promise<RelatorioMensalResponse> {
  const resposta = await api.get<RelatorioMensalResponse>(
    "/api/relatorios-financeiros/mensal",
    { params: filtros, signal: sinal },
  );

  return resposta.data;
}

export function useRelatorioMensal(filtros: FiltrosDoRelatorio) {
  return useQuery({
    queryKey: chaveDoRelatorioMensal(filtros),
    queryFn: ({ signal }) => obterRelatorioMensal(filtros, signal),
  });
}

// GET /api/relatorios-financeiros/consolidado?igrejaId=&ano=&mes= (a igreja é a matriz)
export async function obterRelatorioConsolidado(
  filtros: FiltrosDoRelatorio,
  sinal: AbortSignal,
): Promise<RelatorioConsolidadoResponse> {
  const resposta = await api.get<RelatorioConsolidadoResponse>(
    "/api/relatorios-financeiros/consolidado",
    { params: filtros, signal: sinal },
  );

  return resposta.data;
}

export function useRelatorioConsolidado(filtros: FiltrosDoRelatorio) {
  return useQuery({
    queryKey: chaveDoRelatorioConsolidado(filtros),
    queryFn: ({ signal }) => obterRelatorioConsolidado(filtros, signal),
  });
}
