// Lê as variáveis de ambiente uma vez só, como o ObterObrigatorio do backend:
// se faltar uma obrigatória, o erro diz exatamente qual.

function obrigatoria(nome: string, valor: string | undefined): string {
  if (valor === undefined || valor.trim() === "") {
    throw new Error(`A variável de ambiente ${nome} não foi definida.`);
  }

  return valor;
}

export const URL_DA_API = obrigatoria(
  "VITE_URL_DA_API",
  import.meta.env.VITE_URL_DA_API,
);

// Só até a aula 7.2, quando o token passa a vir do login.
export const TOKEN_DE_DESENVOLVIMENTO = import.meta.env
  .VITE_TOKEN_DE_DESENVOLVIMENTO;
