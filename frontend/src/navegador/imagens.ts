// A foto que vai para a API: 3 × 4, como o quadro da carteirinha, com no máximo
// 600 pixels de largura (e 800 de altura): sobra para imprimir os 24 × 32 mm do
// cartão com nitidez. A altura sai da proporção.
const LARGURA_FINAL = 600;
const QUALIDADE_DO_JPEG = 0.85;

// O pedaço da foto original que vai para a carteirinha, e o tamanho final dele.
export type Recorte = {
  x: number;
  y: number;
  largura: number;
  altura: number;
  larguraFinal: number;
  alturaFinal: number;
};

// O maior retângulo 3 × 4 que cabe na foto, pelo centro. A foto só é reduzida,
// nunca ampliada: ampliar não cria detalhe, só borra.
export function calcularRecorte(largura: number, altura: number): Recorte {
  const maisLargaQue3Por4 = largura * 4 > altura * 3;

  const larguraDoRecorte = maisLargaQue3Por4 ? (altura * 3) / 4 : largura;
  const alturaDoRecorte = maisLargaQue3Por4 ? altura : (largura * 4) / 3;
  const escala = Math.min(1, LARGURA_FINAL / larguraDoRecorte);

  return {
    x: (largura - larguraDoRecorte) / 2,
    y: (altura - alturaDoRecorte) / 2,
    largura: larguraDoRecorte,
    altura: alturaDoRecorte,
    larguraFinal: Math.round(larguraDoRecorte * escala),
    alturaFinal: Math.round(alturaDoRecorte * escala),
  };
}

// O canvas entrega o resultado por callback; a Promise deixa usar await.
function paraJpeg(tela: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolver, rejeitar) => {
    tela.toBlob(
      (blob) => {
        if (blob === null) {
          rejeitar(new Error("Não foi possível gerar a foto."));
        } else {
          resolver(blob);
        }
      },
      "image/jpeg",
      QUALIDADE_DO_JPEG,
    );
  });
}

// "ana.png" → "ana.jpg"
function nomeEmJpeg(nome: string): string {
  const ponto = nome.lastIndexOf(".");
  const base = ponto > 0 ? nome.slice(0, ponto) : nome;

  return `${base}.jpg`;
}

// Recorta em 3 × 4 pelo centro, reduz e devolve um JPEG. Redesenhar no canvas
// também resolve a orientação das fotos de celular: o createImageBitmap aplica a
// rotação anotada no EXIF, e o JPEG novo sai em pé, sem os metadados.
export async function prepararFotoParaCarteirinha(
  arquivo: File,
): Promise<File> {
  const imagem = await createImageBitmap(arquivo, {
    imageOrientation: "from-image",
  });

  try {
    const recorte = calcularRecorte(imagem.width, imagem.height);
    const tela = document.createElement("canvas");
    tela.width = recorte.larguraFinal;
    tela.height = recorte.alturaFinal;

    const contexto = tela.getContext("2d");

    if (contexto === null) {
      throw new Error("O navegador não desenhou a foto.");
    }

    contexto.drawImage(
      imagem,
      recorte.x,
      recorte.y,
      recorte.largura,
      recorte.altura,
      0,
      0,
      recorte.larguraFinal,
      recorte.alturaFinal,
    );

    const jpeg = await paraJpeg(tela);

    return new File([jpeg], nomeEmJpeg(arquivo.name), { type: "image/jpeg" });
  } finally {
    // O bitmap ocupa a memória da imagem inteira, já decodificada: libera na hora.
    imagem.close();
  }
}
