import { describe, expect, it } from "vitest";
import { calcularRecorte } from "./imagens";

describe("calcularRecorte", () => {
  // A foto deitada de celular (4:3): sobram as laterais, cortadas por igual.
  it("tira as laterais de uma foto deitada", () => {
    expect(calcularRecorte(4000, 3000)).toEqual({
      x: 875,
      y: 0,
      largura: 2250,
      altura: 3000,
      larguraFinal: 600,
      alturaFinal: 800,
    });
  });

  // Uma foto em pé mais comprida que 3 × 4: sobram o alto e o baixo.
  it("tira o alto e o baixo de uma foto comprida", () => {
    expect(calcularRecorte(900, 1600)).toEqual({
      x: 0,
      y: 200,
      largura: 900,
      altura: 1200,
      larguraFinal: 600,
      alturaFinal: 800,
    });
  });

  it("uma foto já 3 × 4 só é reduzida", () => {
    expect(calcularRecorte(1200, 1600)).toEqual({
      x: 0,
      y: 0,
      largura: 1200,
      altura: 1600,
      larguraFinal: 600,
      alturaFinal: 800,
    });
  });

  // Ampliar não cria detalhe: uma foto pequena mantém o tamanho.
  it("não amplia uma foto pequena", () => {
    const recorte = calcularRecorte(300, 400);

    expect(recorte.larguraFinal).toBe(300);
    expect(recorte.alturaFinal).toBe(400);
  });

  it("o resultado é sempre 3 × 4", () => {
    for (const [largura, altura] of [
      [1920, 1080],
      [1080, 1920],
      [3024, 4032],
      [500, 500],
    ] as const) {
      const recorte = calcularRecorte(largura, altura);

      expect(recorte.largura * 4).toBeCloseTo(recorte.altura * 3);
      expect(recorte.x).toBeGreaterThanOrEqual(0);
      expect(recorte.y).toBeGreaterThanOrEqual(0);
    }
  });
});
