import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { api } from "./cliente";
import { dataAteHoje, textoObrigatorio, textoOpcional } from "./esquemasComuns";
import type { DataIso, Guid } from "./tipos/comum";
import type {
  ApresentacaoResponse,
  AtualizarApresentacaoRequest,
  CriarApresentacaoRequest,
} from "./tipos/registros";

export const CHAVE_DAS_APRESENTACOES = ["apresentacoes"] as const;

export function chaveDaListaDeApresentacoes(igrejaId: Guid | null) {
  return [...CHAVE_DAS_APRESENTACOES, "lista", { igrejaId }] as const;
}

export function chaveDaApresentacao(id: Guid) {
  return [...CHAVE_DAS_APRESENTACOES, id] as const;
}

// GET /api/apresentacoes?igrejaId=: da mais recente para a mais antiga, sem paginação.
export async function listarApresentacoes(
  igrejaId: Guid | null,
  sinal: AbortSignal,
): Promise<readonly ApresentacaoResponse[]> {
  const resposta = await api.get<ApresentacaoResponse[]>("/api/apresentacoes", {
    params: { igrejaId },
    signal: sinal,
  });

  return resposta.data;
}

export function useApresentacoes(igrejaId: Guid | null) {
  return useQuery({
    queryKey: chaveDaListaDeApresentacoes(igrejaId),
    queryFn: ({ signal }) => listarApresentacoes(igrejaId, signal),
  });
}

// GET /api/apresentacoes/{id}
export async function obterApresentacao(
  id: Guid,
  sinal: AbortSignal,
): Promise<ApresentacaoResponse> {
  const resposta = await api.get<ApresentacaoResponse>(
    `/api/apresentacoes/${id}`,
    { signal: sinal },
  );

  return resposta.data;
}

export function useApresentacao(id: Guid) {
  return useQuery({
    queryKey: chaveDaApresentacao(id),
    queryFn: ({ signal }) => obterApresentacao(id, signal),
  });
}

// POST /api/apresentacoes
export async function criarApresentacao(
  dados: CriarApresentacaoRequest,
): Promise<ApresentacaoResponse> {
  const resposta = await api.post<ApresentacaoResponse>(
    "/api/apresentacoes",
    dados,
  );

  return resposta.data;
}

// PUT /api/apresentacoes/{id}: só enquanto não houver certificado (senão, 422).
export async function atualizarApresentacao(
  id: Guid,
  dados: AtualizarApresentacaoRequest,
): Promise<ApresentacaoResponse> {
  const resposta = await api.put<ApresentacaoResponse>(
    `/api/apresentacoes/${id}`,
    dados,
  );

  return resposta.data;
}

// O ApresentacaoCrianca.IdadeMaxima do C#.
const IDADE_MAXIMA = 12;

// "2015-03-10" + 12 → "2027-03-10". Somar no texto evita o fuso do Date.
function somarAnos(data: DataIso, anos: number): DataIso {
  return `${Number(data.slice(0, 4)) + anos}${data.slice(4)}`;
}

// Espelho do CriarApresentacaoRequestValidator.cs e das regras do ApresentacaoCrianca.cs.
export const esquemaDaApresentacao = z
  .object({
    igrejaId: z.string().min(1, "Escolha a igreja."),
    nomeDaCrianca: textoObrigatorio("Informe o nome da criança.", 150),
    dataNascimentoDaCrianca: dataAteHoje("Informe a data de nascimento."),
    nomeDoPai: textoOpcional(150),
    nomeDaMae: textoOpcional(150),
    dataApresentacao: dataAteHoje("Informe a data da apresentação."),
    oficiante: textoObrigatorio("Informe o oficiante.", 150),
  })
  // Regras que cruzam campos: o refine do objeto recebe todos os campos, e o
  // path diz embaixo de qual campo a mensagem aparece.
  .refine((dados) => dados.nomeDoPai !== null || dados.nomeDaMae !== null, {
    message: "Informe o nome do pai, o da mãe ou os dois.",
    path: ["nomeDoPai"],
  })
  // O Zod roda estas regras mesmo com um campo inválido: com uma data vazia, quem
  // avisa é a mensagem do próprio campo ("Informe a data...").
  .refine(
    (dados) =>
      dados.dataNascimentoDaCrianca === "" ||
      dados.dataApresentacao === "" ||
      dados.dataApresentacao >= dados.dataNascimentoDaCrianca,
    {
      message: "A data não pode ser anterior ao nascimento da criança.",
      path: ["dataApresentacao"],
    },
  )
  .refine(
    (dados) =>
      dados.dataNascimentoDaCrianca === "" ||
      dados.dataApresentacao === "" ||
      dados.dataApresentacao <
        somarAnos(dados.dataNascimentoDaCrianca, IDADE_MAXIMA),
    {
      message: `Na data da apresentação, a criança deve ter menos de ${IDADE_MAXIMA} anos.`,
      path: ["dataApresentacao"],
    },
  );

export type CamposDaApresentacao = z.input<typeof esquemaDaApresentacao>;
export type ApresentacaoValidada = z.output<typeof esquemaDaApresentacao>;

export const APRESENTACAO_EM_BRANCO: CamposDaApresentacao = {
  igrejaId: "",
  nomeDaCrianca: "",
  dataNascimentoDaCrianca: "",
  nomeDoPai: "",
  nomeDaMae: "",
  dataApresentacao: "",
  oficiante: "",
};

// Da resposta da API para os campos do formulário: os null viram "".
export function camposDaApresentacao(
  apresentacao: ApresentacaoResponse,
): CamposDaApresentacao {
  return {
    igrejaId: apresentacao.igrejaId,
    nomeDaCrianca: apresentacao.nomeDaCrianca,
    dataNascimentoDaCrianca: apresentacao.dataNascimentoDaCrianca,
    nomeDoPai: apresentacao.nomeDoPai === null ? "" : apresentacao.nomeDoPai,
    nomeDaMae: apresentacao.nomeDaMae === null ? "" : apresentacao.nomeDaMae,
    dataApresentacao: apresentacao.dataApresentacao,
    oficiante: apresentacao.oficiante,
  };
}
