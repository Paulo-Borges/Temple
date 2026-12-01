import { z } from "zod";

// As mesmas UFs do Endereco.cs (UfsValidas).
export const UFS = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;

// Espelho do EnderecoDtoValidator.cs. O EnderecoDto vai servir também para Membros (7.4B).
export const esquemaDoEndereco = z.object({
  logradouro: z
    .string()
    .trim()
    .min(1, "Informe o logradouro.")
    .max(150, "Use no máximo 150 caracteres."),
  numero: z
    .string()
    .trim()
    .min(1, "Informe o número.")
    .max(10, "Use no máximo 10 caracteres."),
  // O campo vazio chega como "" e sai como null, que é o que a API espera.
  complemento: z
    .string()
    .trim()
    .max(100, "Use no máximo 100 caracteres.")
    .transform((texto) => (texto === "" ? null : texto)),
  bairro: z
    .string()
    .trim()
    .min(1, "Informe o bairro.")
    .max(100, "Use no máximo 100 caracteres."),
  cidade: z
    .string()
    .trim()
    .min(1, "Informe a cidade.")
    .max(100, "Use no máximo 100 caracteres."),
  // Entra como string (o "" do "Selecione") e sai como uma das UFs.
  uf: z.string().pipe(z.enum(UFS, "Escolha a UF.")),
  cep: z
    .string()
    .trim()
    .regex(/^\d{5}-?\d{3}$/, "Informe os 8 números do CEP (ex.: 01001-000)."),
});
