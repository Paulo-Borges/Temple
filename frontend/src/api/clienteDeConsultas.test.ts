import { HttpResponse, http } from "msw";
import { afterEach, describe, expect, it, vi } from "vitest";
import { servidor, urlDaApi } from "../testes/servidor";
import { CHAVE_DO_USUARIO_LOGADO } from "./autenticacao";
import { api } from "./cliente";
import { clienteDeConsultas } from "./clienteDeConsultas";

const URL_DAS_IGREJAS = urlDaApi("/api/igrejas");

// Uma consulta qualquer pelo cache do app, para os erros passarem pelo QueryCache.
function consultarIgrejas() {
  return clienteDeConsultas.fetchQuery({
    queryKey: ["igrejas-do-teste"],
    queryFn: async () => (await api.get<unknown>("/api/igrejas")).data,
  });
}

function responderCom(status: number) {
  servidor.use(
    http.get(URL_DAS_IGREJAS, () =>
      HttpResponse.json({ title: "Erro", status }, { status }),
    ),
  );
}

describe("clienteDeConsultas", () => {
  afterEach(() => {
    // O cache é o do app (um só): cada teste começa sem nada guardado.
    clienteDeConsultas.clear();
    vi.restoreAllMocks();
  });

  it("um 403 manda buscar o /me de novo", async () => {
    const invalidar = vi.spyOn(clienteDeConsultas, "invalidateQueries");
    responderCom(403);

    await expect(consultarIgrejas()).rejects.toThrow();

    expect(invalidar).toHaveBeenCalledWith({
      queryKey: CHAVE_DO_USUARIO_LOGADO,
    });
  });

  // Os outros erros não dizem nada sobre as permissões: o /me fica como está.
  it.each([404, 422, 500])("um %i não mexe no /me", async (status) => {
    const invalidar = vi.spyOn(clienteDeConsultas, "invalidateQueries");
    responderCom(status);

    await expect(consultarIgrejas()).rejects.toThrow();

    expect(invalidar).not.toHaveBeenCalled();
  });
});
