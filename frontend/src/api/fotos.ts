import { useQuery } from "@tanstack/react-query";
import { lerComoEnderecoDeDados } from "../navegador/arquivos";
import { api } from "./cliente";
import { statusDoErro } from "./erros";
import { chaveDoMembro } from "./membros";
import { pedirPdf } from "./pdf";
import type { ArquivoPdf } from "./pdf";
import type { Guid } from "./tipos/comum";

// O mesmo limite do FotoDoMembro.TamanhoMaximoEmBytes do backend.
export const TAMANHO_MAXIMO_DA_FOTO = 2 * 1024 * 1024;

const TIPOS_DE_FOTO: readonly string[] = ["image/jpeg", "image/png"];

// O que o <input type="file"> oferece na janela de escolha.
export const TIPOS_ACEITOS = TIPOS_DE_FOTO.join(",");

// ["membros", id, "foto"]: invalidar o membro também marca a foto como velha.
export function chaveDaFoto(membroId: Guid) {
  return [...chaveDoMembro(membroId), "foto"] as const;
}

// GET /api/membros/{membroId}/foto. A rota pede o token, por isso a foto vem
// pelo Axios (um <img src> não manda o Authorization) e volta como "data:...",
// pronta para o <img>. O 404 quer dizer "ainda não tem foto" e vira null, como no batismo.
export async function obterFoto(
  membroId: Guid,
  sinal: AbortSignal,
): Promise<string | null> {
  try {
    const resposta = await api.get<Blob>(`/api/membros/${membroId}/foto`, {
      responseType: "blob",
      signal: sinal,
    });

    return await lerComoEnderecoDeDados(resposta.data);
  } catch (erro) {
    if (statusDoErro(erro) === 404) {
      return null;
    }

    throw erro;
  }
}

export function useFoto(membroId: Guid) {
  return useQuery({
    queryKey: chaveDaFoto(membroId),
    queryFn: ({ signal }) => obterFoto(membroId, signal),
  });
}

// PUT /api/membros/{membroId}/foto. Com um FormData, o Axios monta o corpo
// multipart/form-data sozinho, com a fronteira (boundary) no Content-Type.
export async function enviarFoto(membroId: Guid, arquivo: File): Promise<void> {
  const formulario = new FormData();
  // "foto" é o nome do parâmetro IFormFile do FotosController.
  formulario.append("foto", arquivo);

  await api.put(`/api/membros/${membroId}/foto`, formulario);
}

// O tipo que o navegador informa (pela extensão). Conferido na foto original,
// antes do recorte: um GIF nem chega a ser desenhado.
export function ehTipoDeFoto(arquivo: File): boolean {
  return TIPOS_DE_FOTO.includes(arquivo.type);
}

// A conferência da foto que vai ser enviada (a já recortada): o tipo e o tamanho.
// Quem confere os bytes de verdade é a API. Devolve a mensagem, ou null se passou.
export function problemaDaFoto(arquivo: File): string | null {
  if (!ehTipoDeFoto(arquivo)) {
    return "Escolha uma foto JPEG ou PNG.";
  }

  if (arquivo.size > TAMANHO_MAXIMO_DA_FOTO) {
    return "A foto deve ter no máximo 2 MB.";
  }

  return null;
}

// GET /api/membros/{membroId}/carteirinha: o PDF gerado na hora.
export function obterCarteirinha(membroId: Guid): Promise<ArquivoPdf> {
  return pedirPdf("get", `/api/membros/${membroId}/carteirinha`);
}
