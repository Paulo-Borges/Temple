import { useQuery } from "@tanstack/react-query";
import { api } from "./cliente";
import type { IgrejaResponse } from "./tipos/igrejas";

// A chave identifica a consulta no cache: quem pedir ["igrejas"] recebe o mesmo dado.
export const CHAVE_DAS_IGREJAS = ["igrejas"] as const;

// GET /api/igrejas. O <IgrejaResponse[]> é uma promessa, não uma conferência:
// o TypeScript acredita no tipo, mas não valida o JSON que chega.
export async function listarIgrejas(
  sinal: AbortSignal,
): Promise<readonly IgrejaResponse[]> {
  const resposta = await api.get<IgrejaResponse[]>("/api/igrejas", {
    signal: sinal,
  });

  return resposta.data;
}

export function useIgrejas() {
  return useQuery({
    queryKey: CHAVE_DAS_IGREJAS,
    // O signal cancela a requisição se o componente sair da tela antes da resposta.
    queryFn: ({ signal }) => listarIgrejas(signal),
  });
}
