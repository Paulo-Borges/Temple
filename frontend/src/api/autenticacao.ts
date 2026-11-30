import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import type {
  LoginResponse,
  UsuarioLogadoResponse,
} from "./tipos/autenticacao";

// As mesmas regras do LoginRequestValidator do backend, com as mensagens que aparecem na tela.
// O backend continua validando: a validação do front é para o usuário, não para a segurança.
export const esquemaDoLogin = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Informe o e-mail.")
    .pipe(z.email("Informe um e-mail válido.")),
  senha: z.string().min(1, "Informe a senha."),
});

// O tipo do corpo do POST sai do esquema, sem escrever o tipo duas vezes.
export type LoginRequest = z.infer<typeof esquemaDoLogin>;

// POST /api/autenticacao/login
export async function fazerLogin(dados: LoginRequest): Promise<LoginResponse> {
  const resposta = await api.post<LoginResponse>(
    "/api/autenticacao/login",
    dados,
  );

  return resposta.data;
}

export const CHAVE_DO_USUARIO_LOGADO = ["usuario-logado"] as const;

// GET /api/autenticacao/me
export async function obterUsuarioLogado(
  sinal: AbortSignal,
): Promise<UsuarioLogadoResponse> {
  const resposta = await api.get<UsuarioLogadoResponse>(
    "/api/autenticacao/me",
    { signal: sinal },
  );

  return resposta.data;
}

export function useUsuarioLogado() {
  return useQuery({
    queryKey: CHAVE_DO_USUARIO_LOGADO,
    queryFn: ({ signal }) => obterUsuarioLogado(signal),
    // Nome e perfis só mudam com um novo login, e o sair limpa o cache: não precisa buscar de novo.
    staleTime: Infinity,
  });
}
