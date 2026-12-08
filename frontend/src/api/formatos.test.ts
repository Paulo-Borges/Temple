import { afterEach, describe, expect, it, vi } from "vitest";
import {
  compararMeses,
  formatarData,
  formatarReais,
  hojeIso,
  lerReais,
  mesAnteriorA,
  mesSeguinteA,
  nomeDoDia,
  nomeDoMesDoAno,
} from "./formatos";

describe("lerReais", () => {
  // it.each: o mesmo teste com várias entradas, como o [Theory] do xUnit.
  it.each([
    ["1.234,56", 1234.56],
    ["1234,56", 1234.56],
    ["150", 150],
    ["0,5", 0.5],
    ["  10,00  ", 10],
    ["1.000.000", 1_000_000],
  ])("lê %j como %s", (texto, esperado) => {
    expect(lerReais(texto)).toBe(esperado);
  });

  it.each([
    ["", "vazio"],
    ["abc", "sem números"],
    ["1,234.56", "no formato americano"],
    ["12,345", "com 3 casas"],
    ["1.23", "com o ponto no lugar da vírgula"],
    ["12.34,00", "com o ponto fora do lugar do milhar"],
    ["-5", "negativo"],
    ["1.000.000.000.000", "com 13 dígitos inteiros"],
  ])("recusa %j (%s)", (texto) => {
    expect(lerReais(texto)).toBeNull();
  });
});

describe("formatarReais", () => {
  // O Intl separa o "R$" do número com um espaço que não quebra a linha
  // (U+00A0), e não com o espaço comum.
  it("formata no padrão brasileiro", () => {
    expect(formatarReais(1234.56)).toBe("R$ 1.234,56");
  });

  it("põe o sinal antes do símbolo", () => {
    expect(formatarReais(-50)).toBe("-R$ 50,00");
  });
});

describe("meses", () => {
  it("o mês anterior a janeiro é o dezembro do ano anterior", () => {
    expect(mesAnteriorA({ ano: 2027, mes: 1 })).toEqual({ ano: 2026, mes: 12 });
  });

  it("o mês seguinte a dezembro é o janeiro do ano seguinte", () => {
    expect(mesSeguinteA({ ano: 2026, mes: 12 })).toEqual({ ano: 2027, mes: 1 });
  });

  it("o mês do meio do ano só muda o número", () => {
    expect(mesSeguinteA({ ano: 2026, mes: 6 })).toEqual({ ano: 2026, mes: 7 });
  });

  // O contrato de um comparador: negativo, zero ou positivo.
  it("compara primeiro o ano e depois o mês", () => {
    expect(compararMeses({ ano: 2026, mes: 12 }, { ano: 2027, mes: 1 })).toBeLessThan(0);
    expect(compararMeses({ ano: 2026, mes: 5 }, { ano: 2026, mes: 5 })).toBe(0);
    expect(compararMeses({ ano: 2026, mes: 11 }, { ano: 2026, mes: 3 })).toBeGreaterThan(0);
  });

  it("escreve o mês por extenso com o ano", () => {
    expect(nomeDoMesDoAno({ ano: 2026, mes: 11 })).toBe("novembro de 2026");
  });
});

describe("datas", () => {
  // Sem o timeZone "UTC" no formato, "1990-05-05" viraria 04/05 no Brasil.
  it("formata a data sem perder um dia pelo fuso", () => {
    expect(formatarData("1990-05-05")).toBe("05/05/1990");
  });

  it("o 29 de fevereiro de um ano bissexto tem dia da semana", () => {
    expect(nomeDoDia({ ano: 2028, mes: 2, dia: 29 })).toBe(
      "terça-feira, 29 de fevereiro",
    );
  });

  // Em 2027, o Date pularia para 1º de março: a função mostra só o dia e o mês.
  it("o 29 de fevereiro fora do ano bissexto não vira 1º de março", () => {
    expect(nomeDoDia({ ano: 2027, mes: 2, dia: 29 })).toBe("29 de fevereiro");
  });
});

describe("hojeIso", () => {
  // Devolve o relógio de verdade depois de cada teste deste bloco.
  afterEach(() => {
    vi.useRealTimers();
  });

  // O relógio falso do Vitest: o mesmo papel do FakeTimeProvider da 9.1A.
  it("usa o dia do fuso do navegador, com dois dígitos no mês e no dia", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 2, 5, 23, 30));

    expect(hojeIso()).toBe("2026-03-05");
  });
});
