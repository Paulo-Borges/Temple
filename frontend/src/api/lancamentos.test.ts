import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mensagensDoCampo } from "../testes/esquemas";
import { esquemaDoLancamento } from "./lancamentos";

// Os campos de uma oferta válida: cada teste muda só o que importa para ele.
const oferta = {
  tipo: "Oferta",
  igrejaId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
  data: "2026-06-15",
  valor: "1.234,56",
  formaPagamento: "Pix",
  membroId: "",
  observacao: "",
} as const;

describe("esquemaDoLancamento", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 5, 15, 10, 0));
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("converte o valor e deixa a oferta anônima", () => {
    const resultado = esquemaDoLancamento.parse(oferta);

    expect(resultado).toEqual({
      tipo: "Oferta",
      igrejaId: "7c9e6679-7425-40de-944b-e07fc1f90ae7",
      data: "2026-06-15",
      valor: 1234.56,
      formaPagamento: "Pix",
      membroId: null,
      observacao: null,
    });
  });

  it.each([
    ["", "Informe o valor."],
    ["12,345", "Use o formato 1.234,56, com no máximo 2 casas."],
    ["0", "O valor deve ser maior que zero."],
  ])("recusa o valor %j", (valor, mensagem) => {
    const resultado = esquemaDoLancamento.safeParse({ ...oferta, valor });

    expect(mensagensDoCampo(resultado, "valor")).toEqual([mensagem]);
  });

  // A união discriminada: o "tipo" troca as regras dos outros campos.
  it("exige o membro no dízimo", () => {
    const resultado = esquemaDoLancamento.safeParse({
      ...oferta,
      tipo: "Dizimo",
    });

    expect(mensagensDoCampo(resultado, "membroId")).toEqual([
      "Escolha o membro.",
    ]);
  });

  it("exige a categoria e a descrição na despesa", () => {
    const resultado = esquemaDoLancamento.safeParse({
      tipo: "Despesa",
      igrejaId: oferta.igrejaId,
      data: oferta.data,
      valor: "80",
      formaPagamento: "Dinheiro",
      categoria: "",
      descricao: " ",
    });

    expect(mensagensDoCampo(resultado, "categoria")).toEqual([
      "Escolha a categoria.",
    ]);
    expect(mensagensDoCampo(resultado, "descricao")).toEqual([
      "Informe a descrição.",
    ]);
  });
});
