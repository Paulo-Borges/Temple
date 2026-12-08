import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mensagensDoCampo } from "../testes/esquemas";
import { criarEsquemaDaPromocao, ehRebaixamento } from "./membros";
import type { MembroResponse } from "./tipos/membros";

describe("ehRebaixamento", () => {
  it.each([
    ["Diacono", "Cooperador", true],
    ["Diacono", "Membro", true],
    ["Diacono", "Presbitero", false],
    ["Diacono", "Diacono", false],
    // O "" é o "Selecione" do <select>: ainda não há escolha.
    ["Diacono", "", false],
  ] as const)("de %s para %j: %s", (cargoAtual, novoCargo, esperado) => {
    expect(ehRebaixamento(cargoAtual, novoCargo)).toBe(esperado);
  });
});

// Um membro completo, com o tipo da resposta da API: se o tipo mudar, o teste nem compila.
const diacono: MembroResponse = {
  id: "0f8fad5b-d9cb-469f-a165-70867728950e",
  matricula: 12,
  nome: "Ana Souza",
  dataNascimento: "1990-05-20",
  endereco: {
    logradouro: "Rua das Oliveiras",
    numero: "100",
    complemento: null,
    bairro: "Centro",
    cidade: "São Paulo",
    uf: "SP",
    cep: "01001000",
  },
  igrejaId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  cargoAtual: "Diacono",
  grupo: null,
  ativo: true,
};

describe("criarEsquemaDaPromocao", () => {
  // "Hoje" é 15/06/2026 em todos os testes deste bloco.
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 10, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("aceita uma promoção sem observação, que sai como null", () => {
    const esquema = criarEsquemaDaPromocao(diacono, null);

    const resultado = esquema.parse({
      novoCargo: "Presbitero",
      dataPromocao: "2026-06-15",
      observacao: "  ",
    });

    expect(resultado).toEqual({
      novoCargo: "Presbitero",
      dataPromocao: "2026-06-15",
      observacao: null,
    });
  });

  it("exige o motivo no rebaixamento, no campo da observação", () => {
    const esquema = criarEsquemaDaPromocao(diacono, null);

    const resultado = esquema.safeParse({
      novoCargo: "Cooperador",
      dataPromocao: "2026-06-15",
      observacao: "",
    });

    expect(mensagensDoCampo(resultado, "observacao")).toEqual([
      "Para rebaixar o cargo, informe o motivo.",
    ]);
  });

  it("recusa a data de amanhã", () => {
    const esquema = criarEsquemaDaPromocao(diacono, null);

    const resultado = esquema.safeParse({
      novoCargo: "Presbitero",
      dataPromocao: "2026-06-16",
      observacao: "",
    });

    expect(mensagensDoCampo(resultado, "dataPromocao")).toEqual([
      "A data não pode estar no futuro.",
    ]);
  });

  it("recusa a data anterior à última mudança de cargo", () => {
    const esquema = criarEsquemaDaPromocao(diacono, "2026-03-10");

    const resultado = esquema.safeParse({
      novoCargo: "Presbitero",
      dataPromocao: "2026-03-09",
      observacao: "",
    });

    expect(mensagensDoCampo(resultado, "dataPromocao")).toEqual([
      "A data não pode ser anterior à última mudança de cargo (10/03/2026).",
    ]);
  });
});
