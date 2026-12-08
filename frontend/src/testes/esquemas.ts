import type { z } from "zod";

// As mensagens de erro de um campo ("observacao", "endereco.cep"), na ordem do Zod.
// Se o esquema aprovou os dados, o teste falha aqui, com o nome do campo.
export function mensagensDoCampo<T>(
  resultado: z.ZodSafeParseResult<T>,
  campo: string,
): string[] {
  if (resultado.success) {
    throw new Error(`O esquema aprovou os dados, mas devia recusar "${campo}".`);
  }

  return resultado.error.issues
    .filter((problema) => problema.path.join(".") === campo)
    .map((problema) => problema.message);
}
