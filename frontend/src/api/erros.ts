import { isAxiosError } from "axios";
import type { ProblemDetails } from "./tipos/comum";

type ResumoDoProblema = Pick<ProblemDetails, "title" | "status" | "detail">;

// Type guard: confere em tempo de execução se o corpo do erro tem o formato do ProblemDetails.
function ehProblemDetails(valor: unknown): valor is ResumoDoProblema {
  return (
    typeof valor === "object" &&
    valor !== null &&
    "title" in valor &&
    typeof valor.title === "string" &&
    "status" in valor &&
    typeof valor.status === "number" &&
    (!("detail" in valor) || typeof valor.detail === "string")
  );
}

// Transforma qualquer erro de uma chamada à API numa frase para mostrar na tela.
export function mensagemDoErro(erro: unknown): string {
  if (isAxiosError(erro)) {
    // Sem resposta: a API está fora do ar, o endereço está errado ou o CORS bloqueou.
    if (erro.response === undefined) {
      return "Não foi possível falar com a API. Confira se ela está rodando.";
    }

    const { status } = erro.response;
    const corpo: unknown = erro.response.data;

    // O detail é a mensagem que o backend escreveu, como "E-mail ou senha inválidos.".
    if (ehProblemDetails(corpo) && corpo.detail !== undefined) {
      return corpo.detail;
    }

    // O 403 da política (perfil sem a permissão) não traz detail.
    if (status === 403) {
      return "O seu perfil não tem permissão para ver isto.";
    }

    // O 401 do token vencido ou ausente não traz detail.
    if (status === 401) {
      return "Sessão inválida ou expirada. Entre de novo.";
    }

    if (ehProblemDetails(corpo)) {
      return corpo.title;
    }

    return `A API respondeu com o erro ${status}.`;
  }

  if (erro instanceof Error) {
    return erro.message;
  }

  return "Erro desconhecido.";
}

// O status HTTP da resposta de erro, ou null se nem houve resposta.
export function statusDoErro(erro: unknown): number | null {
  if (isAxiosError(erro) && erro.response !== undefined) {
    return erro.response.status;
  }

  return null;
}

// Um objeto JSON comum ({ "chave": valor }), com os valores ainda desconhecidos.
function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function ehListaDeTextos(valor: unknown): valor is string[] {
  return (
    Array.isArray(valor) &&
    valor.every((item: unknown) => typeof item === "string")
  );
}

// Os erros por campo de um 400 da validação ({ "endereco.cep": ["..."] }),
// ou null se o erro for de outro tipo.
export function errosDosCampos(
  erro: unknown,
): ReadonlyMap<string, readonly string[]> | null {
  if (!isAxiosError(erro) || erro.response === undefined) {
    return null;
  }

  const corpo: unknown = erro.response.data;

  if (
    erro.response.status !== 400 ||
    !ehObjeto(corpo) ||
    !ehObjeto(corpo.errors)
  ) {
    return null;
  }

  const erros = new Map<string, readonly string[]>();

  // Cada valor é unknown até o type guard conferir que é uma lista de textos.
  for (const [campo, mensagens] of Object.entries(corpo.errors)) {
    if (ehListaDeTextos(mensagens)) {
      erros.set(campo, mensagens);
    }
  }

  return erros;
}
