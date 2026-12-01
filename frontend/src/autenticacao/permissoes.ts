import { useUsuarioLogado } from "../api/autenticacao";
import type { Perfil } from "../api/tipos/enums";

// Espelho do PoliticasDeAutorizacao.cs: cada permissão com os perfis que a têm.
// Se a matriz mudar no backend, muda aqui também. O front só esconde e explica;
// quem barra de verdade é a API (403).
export const PERFIS_POR_PERMISSAO = {
  "Igrejas.Ver": ["Pastor", "Secretario", "Tesoureiro"],
  "Igrejas.Gerenciar": ["Pastor"],
  "Membros.Ver": [
    "Pastor",
    "Secretario",
    "Tesoureiro",
    "Lider",
    "LiderVaroes",
    "LiderIrmas",
    "LiderJovens",
    "LiderCriancas",
  ],
  "Membros.Gerenciar": ["Pastor", "Secretario"],
  "Membros.Promover": ["Pastor"],
  "Usuarios.Gerenciar": ["Pastor"],
  "Aniversariantes.Ver": [
    "Pastor",
    "Secretario",
    "Tesoureiro",
    "Lider",
    "LiderVaroes",
    "LiderIrmas",
    "LiderJovens",
    "LiderCriancas",
  ],
  "Certificados.Emitir": ["Pastor", "Secretario"],
  "Registros.Gerenciar": ["Pastor", "Secretario"],
  "Financeiro.Lancar": ["Pastor", "Tesoureiro"],
  "Financeiro.Estornar": ["Pastor"],
  "Financeiro.FecharMes": ["Pastor", "Tesoureiro"],
  "Financeiro.ReabrirMes": ["Pastor"],
} as const satisfies Record<string, readonly Perfil[]>;

// "Igrejas.Ver" | "Igrejas.Gerenciar" | ...: um nome de permissão errado não compila.
export type Permissao = keyof typeof PERFIS_POR_PERMISSAO;

// Tem a permissão quem tiver pelo menos um dos perfis dela.
export function temPermissao(
  perfis: readonly Perfil[],
  permissao: Permissao,
): boolean {
  const permitidos: readonly Perfil[] = PERFIS_POR_PERMISSAO[permissao];

  return perfis.some((perfil) => permitidos.includes(perfil));
}

// Devolve a função que responde "o usuário logado pode isto?".
// Enquanto o /me não chegou, a resposta é não.
export function usePode(): (permissao: Permissao) => boolean {
  const usuario = useUsuarioLogado();
  const perfis: readonly Perfil[] = usuario.isSuccess
    ? usuario.data.perfis
    : [];

  return (permissao) => temPermissao(perfis, permissao);
}
