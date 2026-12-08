import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import { HttpResponse, http } from "msw";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { describe, expect, it } from "vitest";
import type { Permissao } from "./api/tipos/enums";
import type { UsuarioLogadoResponse } from "./api/tipos/autenticacao";
import { ProvedorDeAutenticacao } from "./autenticacao/ProvedorDeAutenticacao";
import { salvarSessao } from "./autenticacao/sessao";
import { criarRotas } from "./rotas";
import { servidor, urlDaApi } from "./testes/servidor";

// As rotas de verdade (com as páginas sob demanda), num roteador em memória novo.
function abrir(endereco: string) {
  const clienteDeConsultas = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  render(
    <QueryClientProvider client={clienteDeConsultas}>
      <ProvedorDeAutenticacao>
        <RouterProvider
          router={createMemoryRouter(criarRotas(), {
            initialEntries: [endereco],
          })}
        />
      </ProvedorDeAutenticacao>
    </QueryClientProvider>,
  );
}

function logadoCom(permissoes: readonly Permissao[]) {
  salvarSessao({
    token: "token-de-teste",
    expiraEm: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  });

  const usuario: UsuarioLogadoResponse = {
    id: "0f8fad5b-d9cb-469f-a165-70867728950e",
    nome: "Ana Souza",
    email: "ana@exemplo.test",
    membroId: null,
    perfis: ["Tesoureiro"],
    permissoes,
  };
  servidor.use(
    http.get(urlDaApi("/api/autenticacao/me"), () =>
      HttpResponse.json(usuario),
    ),
  );
}

describe("rotas", () => {
  it("carrega a página de login sob demanda", async () => {
    abrir("/login");

    // O código do Login chega pelo import(): o findBy espera.
    expect(
      await screen.findByRole("button", { name: "Entrar" }),
    ).toBeInTheDocument();
  });

  it("sem sessão, uma página protegida leva ao login", async () => {
    abrir("/financeiro");

    expect(
      await screen.findByRole("button", { name: "Entrar" }),
    ).toBeInTheDocument();
  });

  // As permissões vêm do /me: o perfil "Tesoureiro" sozinho não abre nada.
  it("sem a permissão no /me, mostra o Sem permissão", async () => {
    logadoCom([]);
    abrir("/igrejas");

    expect(
      await screen.findByRole("heading", { name: "Sem permissão" }),
    ).toBeInTheDocument();
  });

  it("o menu mostra só o que as permissões do /me deixam", async () => {
    logadoCom(["Financeiro.Lancar"]);
    abrir("/nao-existe");

    const menu = await screen.findByRole("navigation", {
      name: "Menu principal",
    });
    expect(
      await screen.findByRole("link", { name: "Financeiro" }),
    ).toBeInTheDocument();
    expect(menu).not.toHaveTextContent("Igrejas");
    expect(menu).not.toHaveTextContent("Membros");
  });
});
