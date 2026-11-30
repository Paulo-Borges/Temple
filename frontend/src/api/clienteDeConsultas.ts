import { QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";

// Um erro 4xx é do pedido (token, permissão, recurso que não existe): repetir não muda nada.
// Falha de rede e erro 5xx podem ser passageiros: tenta mais uma vez.
function deveTentarDeNovo(falhas: number, erro: Error): boolean {
  if (
    isAxiosError(erro) &&
    erro.response !== undefined &&
    erro.response.status < 500
  ) {
    return false;
  }

  return falhas < 1;
}

// O cache de todas as consultas do app, criado uma vez só.
export const clienteDeConsultas = new QueryClient({
  defaultOptions: {
    queries: {
      // Por 30 s o dado é considerado fresco: voltar à tela não chama a API de novo.
      staleTime: 30_000,
      retry: deveTentarDeNovo,
    },
  },
});
