import { describe, expect, it } from "vitest";
import { problemaDaFoto, TAMANHO_MAXIMO_DA_FOTO } from "./fotos";

// Um File de teste: o conteúdo não importa, só o tipo e o tamanho.
function arquivo(tipo: string, tamanho: number): File {
  return new File([new Uint8Array(tamanho)], "foto", { type: tipo });
}

describe("problemaDaFoto", () => {
  it.each(["image/jpeg", "image/png"])("aceita %s", (tipo) => {
    expect(problemaDaFoto(arquivo(tipo, 1000))).toBeNull();
  });

  it.each(["image/gif", "image/webp", "application/pdf", ""])(
    "recusa o tipo %j",
    (tipo) => {
      expect(problemaDaFoto(arquivo(tipo, 1000))).toBe(
        "Escolha uma foto JPEG ou PNG.",
      );
    },
  );

  // A borda do limite, como no backend: exatamente 2 MB passa; um byte a mais, não.
  it("aceita exatamente 2 MB", () => {
    expect(
      problemaDaFoto(arquivo("image/jpeg", TAMANHO_MAXIMO_DA_FOTO)),
    ).toBeNull();
  });

  it("recusa um byte além de 2 MB", () => {
    expect(
      problemaDaFoto(arquivo("image/jpeg", TAMANHO_MAXIMO_DA_FOTO + 1)),
    ).toBe("A foto deve ter no máximo 2 MB.");
  });
});
