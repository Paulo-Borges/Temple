import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { createMemoryRouter } from "react-router";
import type { InitialEntry } from "react-router";
import { RouterProvider } from "react-router/dom";
import { describe, expect, it } from "vitest";
import type { LoginRequest } from "../api/autenticacao";
import type { LoginResponse } from "../api/tipos/autenticacao";
import { ProvedorDeAutenticacao } from "../autenticacao/ProvedorDeAutenticacao";
import { servidor, urlDaApi } from "../testes/servidor";
import { Login } from "./Login";

const URL_DO_LOGIN = urlDaApi("/api/autenticacao/login");

// Um marcador, e não uma senha: a regra de senha da API recusaria este texto.
const SENHA = "senha-de-teste";

// A tela com tudo de que ela depende: o cache, a autenticação e as rotas.
// O roteador em memória não mexe na barra de endereço; a entrada diz onde ele começa.
function renderizarLogin(entrada: InitialEntry) {
  // Um cache novo por teste: nada do teste anterior fica guardado.
  const clienteDeConsultas = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  const roteador = createMemoryRouter(
    [
      { path: "/login", element: <Login /> },
      { path: "/", element: <h1>Página inicial</h1> },
      { path: "/membros", element: <h1>Página de membros</h1> },
    ],
    { initialEntries: [entrada] },
  );

  render(
    <QueryClientProvider client={clienteDeConsultas}>
      <ProvedorDeAutenticacao>
        <RouterProvider router={roteador} />
      </ProvedorDeAutenticacao>
    </QueryClientProvider>,
  );
}

// Uma sessão que vence daqui a uma hora.
function respostaDoLogin(): LoginResponse {
  return {
    token: "token-de-teste",
    expiraEm: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
  };
}

describe("Login", () => {
  it("mostra as mensagens dos campos e não chama a API", async () => {
    const usuario = userEvent.setup();
    let chamadas = 0;
    servidor.use(
      http.post(URL_DO_LOGIN, () => {
        chamadas += 1;
        return HttpResponse.json(respostaDoLogin());
      }),
    );
    renderizarLogin("/login");

    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    // findBy espera a mensagem aparecer; getBy procura só uma vez, na hora.
    expect(await screen.findByText("Informe o e-mail.")).toBeInTheDocument();
    expect(screen.getByText("Informe a senha.")).toBeInTheDocument();
    expect(screen.getByLabelText("E-mail")).toHaveAttribute("aria-invalid", "true");
    expect(chamadas).toBe(0);
  });

  it("recusa um e-mail fora do formato", async () => {
    const usuario = userEvent.setup();
    renderizarLogin("/login");

    await usuario.type(screen.getByLabelText("E-mail"), "ana@");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Informe um e-mail válido.")).toBeInTheDocument();
  });

  it("mostra a mensagem da API quando a senha está errada", async () => {
    const usuario = userEvent.setup();
    let corpoRecebido: LoginRequest | null = null;
    servidor.use(
      http.post<never, LoginRequest>(URL_DO_LOGIN, async ({ request }) => {
        corpoRecebido = await request.json();
        // O mesmo ProblemDetails que o backend devolve.
        return HttpResponse.json(
          { title: "Unauthorized", status: 401, detail: "E-mail ou senha inválidos." },
          { status: 401 },
        );
      }),
    );
    renderizarLogin("/login");

    await usuario.type(screen.getByLabelText("E-mail"), "  ana@exemplo.test ");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "E-mail ou senha inválidos.",
    );
    // O esquema tirou os espaços do e-mail antes de enviar.
    expect(corpoRecebido).toEqual({ email: "ana@exemplo.test", senha: SENHA });
    expect(screen.getByRole("button", { name: "Entrar" })).toBeEnabled();
  });

  it("avisa quando a API está fora do ar", async () => {
    const usuario = userEvent.setup();
    // HttpResponse.error(): uma falha de rede, sem resposta nenhuma.
    servidor.use(http.post(URL_DO_LOGIN, () => HttpResponse.error()));
    renderizarLogin("/login");

    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.test");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível falar com a API. Confira se ela está rodando.",
    );
  });

  it("desliga o botão enquanto espera a resposta", async () => {
    const usuario = userEvent.setup();
    // A resposta só sai quando o teste mandar: dá tempo de olhar a tela no meio.
    let responder: () => void = () => {};
    const respostaLiberada = new Promise<void>((resolver) => {
      responder = resolver;
    });
    servidor.use(
      http.post(URL_DO_LOGIN, async () => {
        await respostaLiberada;
        return HttpResponse.json(respostaDoLogin());
      }),
    );
    renderizarLogin("/login");

    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.test");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("button", { name: "Entrando…" })).toBeDisabled();

    responder();

    expect(
      await screen.findByRole("heading", { name: "Página inicial" }),
    ).toBeInTheDocument();
  });

  it("entra, guarda a sessão e vai para o início", async () => {
    const usuario = userEvent.setup();
    servidor.use(http.post(URL_DO_LOGIN, () => HttpResponse.json(respostaDoLogin())));
    renderizarLogin("/login");

    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.test");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByRole("heading", { name: "Página inicial" }),
    ).toBeInTheDocument();
    expect(localStorage.getItem("temple.sessao")).toContain("token-de-teste");
  });

  // A RotaProtegida manda para o login com o state { de: "/membros" }.
  it("volta para a página que pediu o login", async () => {
    const usuario = userEvent.setup();
    servidor.use(http.post(URL_DO_LOGIN, () => HttpResponse.json(respostaDoLogin())));
    renderizarLogin({ pathname: "/login", state: { de: "/membros" } });

    await usuario.type(screen.getByLabelText("E-mail"), "ana@exemplo.test");
    await usuario.type(screen.getByLabelText("Senha"), SENHA);
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(
      await screen.findByRole("heading", { name: "Página de membros" }),
    ).toBeInTheDocument();
  });
});
