import { useUsuarioLogado } from "../api/autenticacao";
import type { Permissao } from "../api/tipos/enums";

export type { Permissao } from "../api/tipos/enums";

// As permissões chegam prontas no /me, calculadas pela mesma matriz das policies
// da API. O front só consulta a lista: ele esconde e explica, e quem barra é a API (403).
export function temPermissao(
  permissoes: readonly Permissao[],
  permissao: Permissao,
): boolean {
  return permissoes.includes(permissao);
}

// Devolve a função que responde "o usuário logado pode isto?".
// Enquanto o /me não chegou, a resposta é não.
export function usePode(): (permissao: Permissao) => boolean {
  const usuario = useUsuarioLogado();
  const permissoes: readonly Permissao[] = usuario.isSuccess
    ? usuario.data.permissoes
    : [];

  return (permissao) => temPermissao(permissoes, permissao);
}
