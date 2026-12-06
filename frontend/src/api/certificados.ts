import { pedirPdf } from "./pdf";
import type { ArquivoPdf } from "./pdf";
import type { Guid } from "./tipos/comum";

// Os POSTs emitem: criam o certificado com o próximo número e devolvem o PDF.
// Uma segunda emissão do mesmo registro responde 409.

export function emitirCertificadoDePromocao(
  membroId: Guid,
  historicoCargoId: Guid,
): Promise<ArquivoPdf> {
  return pedirPdf(
    "post",
    `/api/membros/${membroId}/historico-cargos/${historicoCargoId}/certificado`,
  );
}

export function emitirCertificadoDeBatismo(
  membroId: Guid,
): Promise<ArquivoPdf> {
  return pedirPdf("post", `/api/membros/${membroId}/batismo/certificado`);
}

export function emitirCertificadoDeApresentacao(
  apresentacaoId: Guid,
): Promise<ArquivoPdf> {
  return pedirPdf("post", `/api/apresentacoes/${apresentacaoId}/certificado`);
}

// GET: a 2ª via, o mesmo PDF, com o mesmo número e a mesma data de emissão.
export function obterSegundaVia(numero: number): Promise<ArquivoPdf> {
  return pedirPdf("get", `/api/certificados/${numero}`);
}
