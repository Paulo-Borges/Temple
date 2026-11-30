import { z } from "zod";

// A chave do localStorage onde a sessão fica guardada.
const CHAVE_DA_SESSAO = "temple.sessao";

// O localStorage guarda texto que qualquer pessoa pode editar pelo F12 (aba Application).
// Por isso o que vem de lá é conferido pelo Zod antes de ser usado.
const esquemaDaSessao = z.object({
  token: z.string().min(1),
  expiraEm: z.iso.datetime({ offset: true }),
});

// O tipo sai do esquema: o Zod e o TypeScript nunca discordam.
export type Sessao = z.infer<typeof esquemaDaSessao>;

export function sessaoVencida(sessao: Sessao): boolean {
  return Date.parse(sessao.expiraEm) <= Date.now();
}

// Devolve a sessão guardada, ou null se não houver, se estiver estragada ou se já venceu.
export function lerSessao(): Sessao | null {
  const texto = localStorage.getItem(CHAVE_DA_SESSAO);

  if (texto === null) {
    return null;
  }

  let valor: unknown;

  try {
    valor = JSON.parse(texto);
  } catch {
    apagarSessao();
    return null;
  }

  const resultado = esquemaDaSessao.safeParse(valor);

  if (!resultado.success || sessaoVencida(resultado.data)) {
    apagarSessao();
    return null;
  }

  return resultado.data;
}

export function salvarSessao(sessao: Sessao): void {
  localStorage.setItem(CHAVE_DA_SESSAO, JSON.stringify(sessao));
}

export function apagarSessao(): void {
  localStorage.removeItem(CHAVE_DA_SESSAO);
}
