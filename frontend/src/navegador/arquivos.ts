import type { ArquivoPdf } from "../api/pdf";

// O endereço temporário (blob:) ocupa memória até ser liberado. Um minuto basta
// para o download começar ou para a aba nova carregar o PDF.
const TEMPO_ATE_LIBERAR_EM_MS = 60_000;

function liberarDepois(endereco: string): void {
  setTimeout(() => URL.revokeObjectURL(endereco), TEMPO_ATE_LIBERAR_EM_MS);
}

// Salva o arquivo: um link temporário com o atributo download, clicado pelo código.
export function salvarArquivo({ nome, conteudo }: ArquivoPdf): void {
  const endereco = URL.createObjectURL(conteudo);
  const link = document.createElement("a");

  link.href = endereco;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  liberarDepois(endereco);
}

// Mostra o PDF numa janela que já foi aberta no clique: o visualizador de PDF do
// navegador tem o botão de imprimir.
export function mostrarNaJanela(
  janela: Window,
  { conteudo }: ArquivoPdf,
): void {
  const endereco = URL.createObjectURL(conteudo);

  janela.location.href = endereco;
  liberarDepois(endereco);
}

// Lê um arquivo da memória como "data:image/png;base64,...": um texto que o <img>
// mostra direto. Ao contrário do endereço blob:, não há nada para liberar depois.
export function lerComoEnderecoDeDados(arquivo: Blob): Promise<string> {
  return new Promise((resolver, rejeitar) => {
    const leitor = new FileReader();

    leitor.onload = () => {
      // Com o readAsDataURL, o resultado é sempre texto; o typeof confirma para o TypeScript.
      if (typeof leitor.result === "string") {
        resolver(leitor.result);
      } else {
        rejeitar(new Error("O arquivo não foi lido como texto."));
      }
    };
    leitor.onerror = () =>
      rejeitar(new Error("Não foi possível ler o arquivo."));

    leitor.readAsDataURL(arquivo);
  });
}
