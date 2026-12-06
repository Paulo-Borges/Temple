import { api } from "./cliente";

// Um arquivo pronto para salvar ou abrir: o nome e os bytes.
export type ArquivoPdf = {
  nome: string;
  conteudo: Blob;
};

const NOME_DE_RESERVA = "documento.pdf";

// O nome vem no cabeçalho Content-Disposition:
//   attachment; filename=certificado-000012.pdf; filename*=UTF-8''certificado-000012.pdf
// O filename* (RFC 5987) aceita acentos e tem preferência; o filename é o de reserva.
export function nomeDoArquivo(contentDisposition: unknown): string {
  if (typeof contentDisposition !== "string") {
    return NOME_DE_RESERVA;
  }

  const codificado = /filename\*=UTF-8''([^;]+)/i.exec(contentDisposition);

  if (codificado !== null && codificado[1] !== undefined) {
    return decodeURIComponent(codificado[1]);
  }

  const simples = /filename="?([^";]+)"?/i.exec(contentDisposition);

  if (simples !== null && simples[1] !== undefined) {
    return simples[1];
  }

  return NOME_DE_RESERVA;
}

// responseType "blob": o Axios entrega os bytes do PDF, em vez de tentar ler como JSON.
// Serve aos certificados e ao recibo do dízimo.
export async function pedirPdf(
  metodo: "get" | "post",
  url: string,
): Promise<ArquivoPdf> {
  const resposta = await api.request<Blob>({
    method: metodo,
    url,
    responseType: "blob",
  });

  return {
    nome: nomeDoArquivo(resposta.headers["content-disposition"]),
    conteudo: resposta.data,
  };
}
