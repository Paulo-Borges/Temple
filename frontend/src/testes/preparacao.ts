// Os matchers do jest-dom (toBeInTheDocument, toBeDisabled...) no expect do Vitest.
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterAll, afterEach, beforeAll } from "vitest";
import { servidor } from "./servidor";

// "error": uma chamada que nenhum teste preparou derruba o teste, em vez de
// sair para a rede de verdade. (No MSW 2, a opção se chamava onUnhandledRequest.)
beforeAll(() => {
  servidor.listen({ onUnhandledFrame: "error" });
});

afterEach(() => {
  // Desmonta o que o teste renderizou: o próximo começa com a tela vazia.
  cleanup();
  // Tira as rotas que o teste acrescentou com servidor.use(...).
  servidor.resetHandlers();
  // A sessão fica no localStorage: um teste não pode herdar o login de outro.
  localStorage.clear();
});

afterAll(() => {
  servidor.close();
});
