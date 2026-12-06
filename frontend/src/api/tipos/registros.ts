import type { DataIso, Guid } from "./comum";

// GET, POST e PUT /api/membros/{membroId}/batismo
export type BatismoResponse = {
  id: Guid;
  membroId: Guid;
  dataBatismo: DataIso;
  oficiante: string;
  local: string | null;
  // null enquanto o certificado não for emitido.
  numeroDoCertificado: number | null;
};

// O mesmo corpo para registrar (POST) e corrigir (PUT).
export type BatismoRequest = {
  dataBatismo: DataIso;
  oficiante: string;
  local: string | null;
};

// GET /api/apresentacoes e /api/apresentacoes/{id}
export type ApresentacaoResponse = {
  id: Guid;
  igrejaId: Guid;
  nomeDaCrianca: string;
  dataNascimentoDaCrianca: DataIso;
  nomeDoPai: string | null;
  nomeDaMae: string | null;
  dataApresentacao: DataIso;
  oficiante: string;
  numeroDoCertificado: number | null;
};

// POST /api/apresentacoes
export type CriarApresentacaoRequest = {
  igrejaId: Guid;
  nomeDaCrianca: string;
  dataNascimentoDaCrianca: DataIso;
  nomeDoPai: string | null;
  nomeDaMae: string | null;
  dataApresentacao: DataIso;
  oficiante: string;
};

// PUT /api/apresentacoes/{id}: tudo do cadastro, menos a igreja.
export type AtualizarApresentacaoRequest = Omit<
  CriarApresentacaoRequest,
  "igrejaId"
>;
