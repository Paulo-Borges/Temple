import type { DataIso, EnderecoDto, Guid } from "./comum";

// GET /api/igrejas e GET /api/igrejas/{id}
export type IgrejaResponse = {
  id: Guid;
  nome: string;
  cnpj: string;
  telefone: string;
  dataFundacao: DataIso;
  ativa: boolean;
  ehMatriz: boolean;
  igrejaMatrizId: Guid | null;
  endereco: EnderecoDto;
};

// POST /api/igrejas (matriz) e POST /api/igrejas/{matrizId}/filiais
export type CriarIgrejaRequest = {
  nome: string;
  cnpj: string;
  telefone: string;
  dataFundacao: DataIso;
  ativa: boolean;
  endereco: EnderecoDto;
};

// PUT /api/igrejas/{id}: o CNPJ e a data de fundação não mudam depois do cadastro.
export type AtualizarIgrejaRequest = {
  nome: string;
  telefone: string;
  endereco: EnderecoDto;
};
