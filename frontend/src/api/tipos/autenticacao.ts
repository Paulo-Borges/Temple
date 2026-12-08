import type { DataHoraIso, Guid } from "./comum";
import type { Perfil, Permissao } from "./enums";

// POST /api/autenticacao/login
export type LoginResponse = {
  token: string;
  expiraEm: DataHoraIso;
};

// GET /api/autenticacao/me
export type UsuarioLogadoResponse = {
  id: Guid;
  nome: string;
  email: string;
  membroId: Guid | null;
  perfis: readonly Perfil[];
  // Calculadas no backend a partir dos perfis.
  permissoes: readonly Permissao[];
};
