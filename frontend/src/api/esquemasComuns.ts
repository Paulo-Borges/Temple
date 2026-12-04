import { z } from "zod";
import { hojeIso } from "./formatos";

// Os mesmos blocos das RegrasDaApresentacao.cs (NomeObrigatorio, NomeOpcional e
// AteHoje), para os esquemas de batismo e de apresentação não repetirem a regra.

export function textoObrigatorio(mensagemSeVazio: string, maximo: number) {
  return z
    .string()
    .trim()
    .min(1, mensagemSeVazio)
    .max(maximo, `Use no máximo ${maximo} caracteres.`);
}

// O campo vazio chega como "" e sai como null, que é o que a API espera.
export function textoOpcional(maximo: number) {
  return z
    .string()
    .trim()
    .max(maximo, `Use no máximo ${maximo} caracteres.`)
    .transform((texto) => (texto === "" ? null : texto));
}

export function dataAteHoje(mensagemSeVazia: string) {
  return z.iso
    .date(mensagemSeVazia)
    .refine((data) => data <= hojeIso(), "A data não pode estar no futuro.");
}
