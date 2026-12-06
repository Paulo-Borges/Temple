import type { ArquivoPdf } from "../api/certificados";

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
