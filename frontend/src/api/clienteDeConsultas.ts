import { MutationCache, QueryCache, QueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { CHAVE_DO_USUARIO_LOGADO } from "./autenticacao";
import { statusDoErro } from "./erros";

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

// Um 403 quer dizer que as permissões mudaram desde que o /me foi lido (a API lê os
// perfis do banco a cada requisição): o /me é buscado de novo, e o menu e os
// botões se ajustam sozinhos.
function atualizarPermissoesSeRecusou(erro: Error): void {
  if (statusDoErro(erro) === 403) {
    void clienteDeConsultas.invalidateQueries({
      queryKey: CHAVE_DO_USUARIO_LOGADO,
    });
  }
}

// O cache de todas as consultas do app, criado uma vez só.
export const clienteDeConsultas = new QueryClient({
  // Os erros de toda consulta e de toda mutação passam por aqui, num lugar só.
  queryCache: new QueryCache({ onError: atualizarPermissoesSeRecusou }),
  mutationCache: new MutationCache({ onError: atualizarPermissoesSeRecusou }),
  defaultOptions: {
    queries: {
      // Por 30 s o dado é considerado fresco: voltar à tela não chama a API de novo.
      staleTime: 30_000,
      retry: deveTentarDeNovo,
    },
  },
});
