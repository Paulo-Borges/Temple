import { describe, expect, it } from "vitest";
import { nomeDoArquivo } from "./pdf";

describe("nomeDoArquivo", () => {
  it("prefere o filename*, que aceita acentos", () => {
    expect(
      nomeDoArquivo(
        "attachment; filename=recibo.pdf; filename*=UTF-8''recibo-d%C3%ADzimo.pdf",
      ),
    ).toBe("recibo-dízimo.pdf");
  });

  it("usa o filename quando não há o filename*", () => {
    expect(nomeDoArquivo('attachment; filename="certificado-000012.pdf"')).toBe(
      "certificado-000012.pdf",
    );
  });

  // O cabeçalho chega como unknown: pode faltar ou vir num formato inesperado.
  it.each([undefined, null, 42, "attachment"])(
    "sem um nome no cabeçalho (%j), usa o nome de reserva",
    (cabecalho) => {
      expect(nomeDoArquivo(cabecalho)).toBe("documento.pdf");
    },
  );
});
