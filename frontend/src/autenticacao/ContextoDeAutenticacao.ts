import { createContext, use } from "react";
import type { Sessao } from "./sessao";

// "usuario": clicou em Sair. "expirada": o token venceu ou a API o recusou (401).
export type MotivoDaSaida = "usuario" | "expirada";

export type Autenticacao = {
  sessao: Sessao | null;
  // Liga o aviso "sua sessão expirou" na tela de login.
  sessaoExpirou: boolean;
  entrar: (sessao: Sessao) => void;
  sair: (motivo: MotivoDaSaida) => void;
};

// O null quer dizer "fora do provedor". O Hook abaixo troca isso por um erro claro, sem "!".
export const ContextoDeAutenticacao = createContext<Autenticacao | null>(null);

export function useAutenticacao(): Autenticacao {
  const autenticacao = use(ContextoDeAutenticacao);

  if (autenticacao === null) {
    throw new Error(
      "useAutenticacao precisa estar dentro do <ProvedorDeAutenticacao>.",
    );
  }

  return autenticacao;
}
