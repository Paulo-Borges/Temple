import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { esquemaDoEndereco } from "./endereco";
import { hojeIso } from "./formatos";
import type { Guid, PaginaResponse } from "./tipos/comum";
import { GRUPOS_DE_MEMBRO, TIPOS_DE_CARGO } from "./tipos/enums";
import type { TipoCargo } from "./tipos/enums";
import type {
  AtualizarMembroRequest,
  CriarMembroRequest,
  HistoricoCargoResponse,
  MembroResponse,
} from "./tipos/membros";

export const TAMANHO_DA_PAGINA = 20;

// Os filtros de GET /api/membros. O null é "sem filtro".
export type FiltrosDosMembros = {
  nome: string | null;
  igrejaId: Guid | null;
  cargo: TipoCargo | null;
  ativo: boolean | null;
  pagina: number;
};

// Tudo de membros começa com ["membros"]: invalidar essa chave marca como velhas
// as listas (com qualquer filtro), cada membro aberto e cada histórico.
export const CHAVE_DOS_MEMBROS = ["membros"] as const;

// O objeto dos filtros faz parte da chave: cada combinação tem o seu cache.
export function chaveDaListaDeMembros(filtros: FiltrosDosMembros) {
  return [...CHAVE_DOS_MEMBROS, "lista", filtros] as const;
}

export function chaveDoMembro(id: Guid) {
  return [...CHAVE_DOS_MEMBROS, id] as const;
}

export function chaveDoHistoricoDeCargos(id: Guid) {
  return [...chaveDoMembro(id), "historico-cargos"] as const;
}

// GET /api/membros?nome=&igrejaId=&cargo=&ativo=&pagina=&tamanhoPagina=
export async function listarMembros(
  filtros: FiltrosDosMembros,
  sinal: AbortSignal,
): Promise<PaginaResponse<MembroResponse>> {
  // O Axios não põe na URL os parâmetros null: sem filtro, sem parâmetro.
  const resposta = await api.get<PaginaResponse<MembroResponse>>(
    "/api/membros",
    { params: { ...filtros, tamanhoPagina: TAMANHO_DA_PAGINA }, signal: sinal },
  );

  return resposta.data;
}

export function useMembros(filtros: FiltrosDosMembros) {
  return useQuery({
    queryKey: chaveDaListaDeMembros(filtros),
    queryFn: ({ signal }) => listarMembros(filtros, signal),
    // Enquanto a página (ou o filtro) nova chega, a lista anterior continua na tela,
    // com isPlaceholderData = true. Sem isso, a tabela sumiria a cada clique.
    placeholderData: keepPreviousData,
  });
}

// GET /api/membros/{id}
export async function obterMembro(
  id: Guid,
  sinal: AbortSignal,
): Promise<MembroResponse> {
  const resposta = await api.get<MembroResponse>(`/api/membros/${id}`, {
    signal: sinal,
  });

  return resposta.data;
}

export function useMembro(id: Guid) {
  return useQuery({
    queryKey: chaveDoMembro(id),
    queryFn: ({ signal }) => obterMembro(id, signal),
  });
}

// GET /api/membros/{id}/historico-cargos
export async function listarHistoricoDeCargos(
  id: Guid,
  sinal: AbortSignal,
): Promise<readonly HistoricoCargoResponse[]> {
  const resposta = await api.get<HistoricoCargoResponse[]>(
    `/api/membros/${id}/historico-cargos`,
    { signal: sinal },
  );

  return resposta.data;
}

export function useHistoricoDeCargos(id: Guid) {
  return useQuery({
    queryKey: chaveDoHistoricoDeCargos(id),
    queryFn: ({ signal }) => listarHistoricoDeCargos(id, signal),
  });
}

// POST /api/membros
export async function criarMembro(
  dados: CriarMembroRequest,
): Promise<MembroResponse> {
  const resposta = await api.post<MembroResponse>("/api/membros", dados);

  return resposta.data;
}

// PUT /api/membros/{id}
export async function atualizarMembro(
  id: Guid,
  dados: AtualizarMembroRequest,
): Promise<MembroResponse> {
  const resposta = await api.put<MembroResponse>(`/api/membros/${id}`, dados);

  return resposta.data;
}

// POST /api/membros/{id}/ativar e /desativar: respondem 204, sem corpo.
export async function ativarMembro(id: Guid): Promise<void> {
  await api.post(`/api/membros/${id}/ativar`);
}

export async function desativarMembro(id: Guid): Promise<void> {
  await api.post(`/api/membros/${id}/desativar`);
}

// Espelho do CriarMembroRequestValidator.cs (e do Membro.TamanhoMaximoNome).
export const esquemaDoMembro = z.object({
  nome: z
    .string()
    .trim()
    .min(1, "Informe o nome.")
    .max(150, "Use no máximo 150 caracteres."),
  dataNascimento: z.iso
    .date("Informe a data de nascimento.")
    .refine((data) => data <= hojeIso(), "A data não pode estar no futuro."),
  igrejaId: z.string().min(1, "Escolha a igreja."),
  cargoAtual: z.string().pipe(z.enum(TIPOS_DE_CARGO, "Escolha o cargo.")),
  // O "" é a opção "Sem grupo" do <select>, e sai como null.
  grupo: z
    .string()
    .pipe(
      z.union(
        [z.literal(""), z.enum(GRUPOS_DE_MEMBRO)],
        "Escolha um grupo da lista.",
      ),
    )
    .transform((grupo) => (grupo === "" ? null : grupo)),
  endereco: esquemaDoEndereco,
});

export type CamposDoMembro = z.input<typeof esquemaDoMembro>;
export type MembroValidado = z.output<typeof esquemaDoMembro>;

export const MEMBRO_EM_BRANCO: CamposDoMembro = {
  nome: "",
  dataNascimento: "",
  igrejaId: "",
  cargoAtual: "",
  grupo: "",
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

// Da resposta da API para os campos do formulário: os null viram "".
export function camposDoMembro(membro: MembroResponse): CamposDoMembro {
  return {
    nome: membro.nome,
    dataNascimento: membro.dataNascimento,
    igrejaId: membro.igrejaId,
    cargoAtual: membro.cargoAtual,
    grupo: membro.grupo === null ? "" : membro.grupo,
    endereco: {
      ...membro.endereco,
      complemento:
        membro.endereco.complemento === null ? "" : membro.endereco.complemento,
    },
  };
}
