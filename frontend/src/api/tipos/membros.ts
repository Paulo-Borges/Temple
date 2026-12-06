import type { DataHoraIso, DataIso, EnderecoDto, Guid } from "./comum";
import type { GrupoMembro, TipoCargo } from "./enums";

// GET /api/membros/{id}; GET /api/membros devolve PaginaResponse<MembroResponse>.
export type MembroResponse = {
  id: Guid;
  matricula: number;
  nome: string;
  dataNascimento: DataIso;
  endereco: EnderecoDto;
  igrejaId: Guid;
  cargoAtual: TipoCargo;
  grupo: GrupoMembro | null;
  ativo: boolean;
};

// POST /api/membros/{id}/promocoes: promove ou rebaixa (o rebaixamento exige a observação).
export type PromoverCargoRequest = {
  novoCargo: TipoCargo;
  dataPromocao: DataIso;
  observacao: string | null;
};

// GET /api/membros/{id}/historico-cargos
export type HistoricoCargoResponse = {
  id: Guid;
  cargoAnterior: TipoCargo;
  cargoNovo: TipoCargo;
  dataPromocao: DataIso;
  rebaixamento: boolean;
  observacao: string | null;
  promovidoPorId: Guid | null;
  promovidoPorNome: string | null;
  registradoEm: DataHoraIso | null;
  // null enquanto o certificado da promoção não for emitido.
  numeroDoCertificado: number | null;
};

// POST /api/membros
export type CriarMembroRequest = {
  nome: string;
  dataNascimento: DataIso;
  endereco: EnderecoDto;
  igrejaId: Guid;
  cargoAtual: TipoCargo;
  grupo: GrupoMembro | null;
};

// PUT /api/membros/{id}: a data de nascimento e a igreja não mudam, e o cargo
// muda pela promoção (aula 8.3).
export type AtualizarMembroRequest = {
  nome: string;
  endereco: EnderecoDto;
  grupo: GrupoMembro | null;
};
