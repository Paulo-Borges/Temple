import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HttpResponse, http } from "msw";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { prepararFotoParaCarteirinha } from "../navegador/imagens";
import { servidor, urlDaApi } from "../testes/servidor";
import { FotoECarteirinha, FotoNoCabecalho } from "./FotoECarteirinha";

const MEMBRO_ID = "0f8fad5b-d9cb-469f-a165-70867728950e";
const URL_DA_FOTO = urlDaApi(`/api/membros/${MEMBRO_ID}/foto`);

// Os 8 bytes de assinatura do PNG: para a tela, basta o tipo e o tamanho.
const BYTES_DE_PNG = new Uint8Array([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

function pngDeTeste(nome: string): File {
  return new File([BYTES_DE_PNG], nome, { type: "image/png" });
}

// O jsdom não tem o createImageBitmap nem um <canvas> que desenhe: o recorte
// é trocado por um falso, que devolve um JPEG pequeno com o nome trocado. O
// cálculo do recorte tem os testes dele (imagens.test.ts), e o desenho de
// verdade é conferido no navegador.
vi.mock("../navegador/imagens", () => ({
  prepararFotoParaCarteirinha: vi.fn(),
}));

const prepararFoto = vi.mocked(prepararFotoParaCarteirinha);

const BYTES_DE_JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);

beforeEach(() => {
  // Zera as chamadas anotadas: cada teste conta só as suas.
  prepararFoto.mockClear();
  prepararFoto.mockImplementation(
    async (arquivo) =>
      new File([BYTES_DE_JPEG], arquivo.name.replace(/\.\w+$/, ".jpg"), {
        type: "image/jpeg",
      }),
  );
});

type Opcoes = {
  membroAtivo: boolean;
  podeEnviar: boolean;
  podeEmitir: boolean;
};

const PASTOR_COM_MEMBRO_ATIVO: Opcoes = {
  membroAtivo: true,
  podeEnviar: true,
  podeEmitir: true,
};

function renderizar(opcoes: Opcoes) {
  const clienteDeConsultas = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  render(
    <QueryClientProvider client={clienteDeConsultas}>
      <FotoNoCabecalho membroId={MEMBRO_ID} />
      <FotoECarteirinha membroId={MEMBRO_ID} nome="Ana Souza" {...opcoes} />
    </QueryClientProvider>,
  );
}

// A API sem foto (404) ou com foto (os bytes do PNG).
function semFoto() {
  return http.get(URL_DA_FOTO, () =>
    HttpResponse.json(
      {
        title: "Recurso não encontrado.",
        status: 404,
        detail: "O membro ainda não tem foto.",
      },
      { status: 404 },
    ),
  );
}

function comFoto() {
  return http.get(URL_DA_FOTO, () =>
    HttpResponse.arrayBuffer(BYTES_DE_PNG.buffer, {
      headers: { "Content-Type": "image/png" },
    }),
  );
}

describe("FotoECarteirinha", () => {
  it("sem foto: mostra o quadro vazio e avisa o que falta para a carteirinha", async () => {
    servidor.use(semFoto());
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    expect(
      await screen.findByText(
        "Envie a foto do membro para emitir a carteirinha.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByText("Sem foto")).toBeInTheDocument();
    expect(screen.getByLabelText("Escolher foto")).toBeInTheDocument();
    // Sem foto, o cabeçalho não mostra miniatura nenhuma.
    expect(screen.queryAllByRole("img")).toHaveLength(0);
  });

  it("com foto: mostra a imagem, a miniatura e os botões da carteirinha", async () => {
    servidor.use(comFoto());
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    const foto = await screen.findByRole("img", { name: "Foto de Ana Souza" });
    // A foto veio pelo Axios e virou um endereço data:, que o <img> mostra direto.
    expect(foto).toHaveAttribute(
      "src",
      expect.stringMatching(/^data:image\/png;base64,/),
    );
    // A miniatura do cabeçalho tem alt="": é decorativa, e o papel dela é "presentation".
    expect(screen.getByRole("presentation")).toHaveAttribute(
      "src",
      foto.getAttribute("src"),
    );
    expect(screen.getByLabelText("Trocar foto")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Baixar" })).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Imprimir" }),
    ).toBeInTheDocument();
  });

  // O accept do <input> só filtra a janela do sistema: a pessoa pode escolher "Todos
  // os arquivos". O applyAccept: false faz o user-event deixar passar, como ela faria.
  it("recusa um arquivo que não é JPEG nem PNG, sem chamar a API", async () => {
    const usuario = userEvent.setup({ applyAccept: false });
    let envios = 0;
    servidor.use(
      semFoto(),
      http.put(URL_DA_FOTO, () => {
        envios += 1;
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      new File(["GIF89a"], "foto.gif", { type: "image/gif" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Escolha uma foto JPEG ou PNG.",
    );
    expect(
      screen.queryByRole("button", { name: "Enviar foto" }),
    ).not.toBeInTheDocument();
    expect(envios).toBe(0);
    expect(prepararFoto).not.toHaveBeenCalled();
  });

  it("mostra a prévia e só envia ao confirmar", async () => {
    const usuario = userEvent.setup();
    let tipoRecebido: string | null = null;
    let corpoRecebido: string | null = null;
    servidor.use(
      semFoto(),
      // O corpo é lido cru: o request.formData() do Node não reconhece o File do
      // jsdom (são duas implementações diferentes da mesma API).
      http.put(URL_DA_FOTO, async ({ request }) => {
        tipoRecebido = request.headers.get("Content-Type");
        corpoRecebido = await request.text();
        // Depois do envio, o GET passa a devolver a foto.
        servidor.use(comFoto());
        return new HttpResponse(null, { status: 204 });
      }),
    );
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      pngDeTeste("ana.png"),
    );

    expect(
      await screen.findByRole("img", { name: "Prévia da foto escolhida" }),
    ).toBeInTheDocument();
    expect(corpoRecebido).toBeNull();

    await usuario.click(screen.getByRole("button", { name: "Enviar foto" }));

    expect(await screen.findByRole("status")).toHaveTextContent(
      "Foto enviada.",
    );
    // Um multipart com a fronteira no Content-Type e o arquivo no campo "foto",
    // o nome do parâmetro IFormFile do backend.
    expect(tipoRecebido).toMatch(/^multipart\/form-data; boundary=/);
    expect(corpoRecebido).toContain(
      'Content-Disposition: form-data; name="foto"; filename="ana.jpg"',
    );
    // O que vai é a foto recortada, já em JPEG.
    expect(corpoRecebido).toContain("Content-Type: image/jpeg");
    expect(
      screen.getByRole("img", { name: "Foto de Ana Souza" }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("img", { name: "Prévia da foto escolhida" }),
    ).not.toBeInTheDocument();
  });

  // A foto da câmera passa dos 2 MB, mas o que vai para a API é a recortada.
  it("aceita uma foto grande, porque ela é reduzida antes", async () => {
    const usuario = userEvent.setup();
    servidor.use(semFoto());
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      new File([new Uint8Array(5 * 1024 * 1024)], "camera.jpg", {
        type: "image/jpeg",
      }),
    );

    expect(
      await screen.findByRole("img", { name: "Prévia da foto escolhida" }),
    ).toBeInTheDocument();
    expect(prepararFoto).toHaveBeenCalledOnce();
  });

  it("avisa quando o navegador não consegue ler a imagem", async () => {
    const usuario = userEvent.setup();
    prepararFoto.mockRejectedValue(new Error("imagem quebrada"));
    servidor.use(semFoto());
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      pngDeTeste("quebrada.png"),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível ler a imagem. Escolha outra foto.",
    );
    expect(
      screen.queryByRole("button", { name: "Enviar foto" }),
    ).not.toBeInTheDocument();
  });

  it("Cancelar descarta a foto escolhida", async () => {
    const usuario = userEvent.setup();
    servidor.use(semFoto());
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      pngDeTeste("ana.png"),
    );
    await usuario.click(
      await screen.findByRole("button", { name: "Cancelar" }),
    );

    expect(
      screen.queryByRole("img", { name: "Prévia da foto escolhida" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Enviar foto" }),
    ).not.toBeInTheDocument();
  });

  it("mostra a mensagem da API quando ela recusa a foto", async () => {
    const usuario = userEvent.setup();
    servidor.use(
      semFoto(),
      http.put(URL_DA_FOTO, () =>
        HttpResponse.json(
          {
            title: "Regra de negócio violada.",
            status: 422,
            detail: "Não foi possível ler a imagem. Envie outra foto.",
          },
          { status: 422 },
        ),
      ),
    );
    renderizar(PASTOR_COM_MEMBRO_ATIVO);

    await usuario.upload(
      await screen.findByLabelText("Escolher foto"),
      pngDeTeste("quebrada.png"),
    );
    await usuario.click(
      await screen.findByRole("button", { name: "Enviar foto" }),
    );

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não foi possível ler a imagem. Envie outra foto.",
    );
    // A prévia continua: a pessoa vê qual arquivo foi recusado.
    expect(
      screen.getByRole("img", { name: "Prévia da foto escolhida" }),
    ).toBeInTheDocument();
  });

  it("membro desativado: a foto continua, mas sem envio e sem carteirinha", async () => {
    servidor.use(comFoto());
    renderizar({ ...PASTOR_COM_MEMBRO_ATIVO, membroAtivo: false });

    expect(
      await screen.findByText("Membro desativado não recebe carteirinha."),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("img", { name: "Foto de Ana Souza" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Trocar foto")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Baixar" }),
    ).not.toBeInTheDocument();
  });

  it("sem as permissões: só a foto", async () => {
    servidor.use(comFoto());
    renderizar({ membroAtivo: true, podeEnviar: false, podeEmitir: false });

    expect(
      await screen.findByRole("img", { name: "Foto de Ana Souza" }),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Trocar foto")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Baixar" }),
    ).not.toBeInTheDocument();
  });
});
