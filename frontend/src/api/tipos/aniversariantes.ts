import type { DataIso, Guid } from "./comum";
import type { GrupoMembro } from "./enums";

// GET /api/membros/aniversariantes: só membros ativos, em ordem de dia e de nome.
// A idade é calculada pela API com o ano atual.
export type AniversarianteResponse = {
  id: Guid;
  matricula: number;
  nome: string;
  dataNascimento: DataIso;
  dia: number;
  idadeQueCompleta: number;
  igrejaId: Guid;
  nomeDaIgreja: string;
  grupo: GrupoMembro | null;
};
