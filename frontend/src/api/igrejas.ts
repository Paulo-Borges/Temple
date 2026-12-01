import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { esquemaDoEndereco } from "./endereco";
import type { Guid } from "./tipos/comum";
import type {
  AtualizarIgrejaRequest,
  CriarIgrejaRequest,
  IgrejaResponse,
} from "./tipos/igrejas";

// A chave identifica a consulta no cache: quem pedir ["igrejas"] recebe o mesmo dado.
export const CHAVE_DAS_IGREJAS = ["igrejas"] as const;

// ["igrejas", id]: começa com a chave da lista, então invalidar ["igrejas"]
// marca como velhas a lista e todas as igrejas abertas uma a uma.
export function chaveDaIgreja(id: Guid) {
  return [...CHAVE_DAS_IGREJAS, id] as const;
}

// GET /api/igrejas. O <IgrejaResponse[]> é uma promessa, não uma conferência:
// o TypeScript acredita no tipo, mas não valida o JSON que chega.
export async function listarIgrejas(
  sinal: AbortSignal,
): Promise<readonly IgrejaResponse[]> {
  const resposta = await api.get<IgrejaResponse[]>("/api/igrejas", {
    signal: sinal,
  });

  return resposta.data;
}

export function useIgrejas() {
  return useQuery({
    queryKey: CHAVE_DAS_IGREJAS,
    // O signal cancela a requisição se o componente sair da tela antes da resposta.
    queryFn: ({ signal }) => listarIgrejas(signal),
  });
}

// GET /api/igrejas/{id}
export async function obterIgreja(
  id: Guid,
  sinal: AbortSignal,
): Promise<IgrejaResponse> {
  const resposta = await api.get<IgrejaResponse>(`/api/igrejas/${id}`, {
    signal: sinal,
  });

  return resposta.data;
}

export function useIgreja(id: Guid) {
  return useQuery({
    queryKey: chaveDaIgreja(id),
    queryFn: ({ signal }) => obterIgreja(id, signal),
  });
}

// POST /api/igrejas
export async function criarMatriz(
  dados: CriarIgrejaRequest,
): Promise<IgrejaResponse> {
  const resposta = await api.post<IgrejaResponse>("/api/igrejas", dados);

  return resposta.data;
}

// POST /api/igrejas/{matrizId}/filiais
export async function criarFilial(
  matrizId: Guid,
  dados: CriarIgrejaRequest,
): Promise<IgrejaResponse> {
  const resposta = await api.post<IgrejaResponse>(
    `/api/igrejas/${matrizId}/filiais`,
    dados,
  );

  return resposta.data;
}

// PUT /api/igrejas/{id}
export async function atualizarIgreja(
  id: Guid,
  dados: AtualizarIgrejaRequest,
): Promise<IgrejaResponse> {
  const resposta = await api.put<IgrejaResponse>(`/api/igrejas/${id}`, dados);

  return resposta.data;
}

// POST /api/igrejas/{id}/ativar e /desativar: respondem 204, sem corpo.
export async function ativarIgreja(id: Guid): Promise<void> {
  await api.post(`/api/igrejas/${id}/ativar`);
}

export async function desativarIgreja(id: Guid): Promise<void> {
  await api.post(`/api/igrejas/${id}/desativar`);
}

// A data de hoje no fuso do navegador, no formato do <input type="date">.
function hojeIso(): string {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");

  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// Espelho do CriarIgrejaRequestValidator.cs (e das RegrasDaIgreja.cs).
export const esquemaDaIgreja = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome.")
    .max(150, "Use no máximo 150 caracteres."),
  cnpj: z
    .string()
    .trim()
    .min(1, "Informe o CNPJ.")
    .regex(
      /^[A-Za-z0-9]{2}\.?[A-Za-z0-9]{3}\.?[A-Za-z0-9]{3}\/?[A-Za-z0-9]{4}-?\d{2}$/,
      "Informe 12 letras ou números e 2 dígitos (ex.: 11.222.333/0001-81).",
    ),
  telefone: z
    .string()
    .trim()
    .min(1, "Informe o telefone.")
    .regex(
      /^\(?\d{2}\)?\s?\d{4,5}-?\d{4}$/,
      "Informe o DDD e 8 ou 9 dígitos (ex.: (11) 3333-4444).",
    ),
  // As datas no formato ISO (AAAA-MM-DD) podem ser comparadas como texto.
  dataFundacao: z.iso
    .date("Informe a data de fundação.")
    .refine((data) => data <= hojeIso(), "A data não pode estar no futuro."),
  ativa: z.boolean(),
  endereco: esquemaDoEndereco,
});

// O que o formulário guarda (z.input) e o que sai depois do Zod (z.output):
// no input o complemento é string e a UF é qualquer texto; no output, string | null e uma das UFs.
export type CamposDaIgreja = z.input<typeof esquemaDaIgreja>;
export type IgrejaValidada = z.output<typeof esquemaDaIgreja>;

export const IGREJA_EM_BRANCO: CamposDaIgreja = {
  nome: "",
  cnpj: "",
  telefone: "",
  dataFundacao: "",
  ativa: true,
  endereco: {
    logradouro: "",
    numero: "",
    complemento: "",
    bairro: "",
    cidade: "",
    uf: "",
    cep: "",
  },
};

// Da resposta da API para os campos do formulário: o complemento null vira "".
export function camposDaIgreja(igreja: IgrejaResponse): CamposDaIgreja {
  return {
    nome: igreja.nome,
    cnpj: igreja.cnpj,
    telefone: igreja.telefone,
    dataFundacao: igreja.dataFundacao,
    ativa: igreja.ativa,
    endereco: {
      ...igreja.endereco,
      complemento:
        igreja.endereco.complemento === null ? "" : igreja.endereco.complemento,
    },
  };
}
