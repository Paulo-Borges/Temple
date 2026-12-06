import { useMutation } from "@tanstack/react-query";
import { mensagemDoErro } from "../api/erros";
import type { ArquivoPdf } from "../api/pdf";
import { mostrarNaJanela, salvarArquivo } from "../navegador/arquivos";

const classeDoBotao =
  "rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60";

type AcoesDoPdfProps = {
  // O que aparece antes dos botões: "Certificado nº 12", "Recibo do dízimo".
  rotulo: string;
  // Busca o PDF na API. Cada uso diz qual: a 2ª via de um certificado, um recibo.
  obter: () => Promise<ArquivoPdf>;
};

// Baixar e Imprimir um PDF que já existe na API.
export function AcoesDoPdf({ rotulo, obter }: AcoesDoPdfProps) {
  const pedido = useMutation({ mutationFn: obter });

  function baixar() {
    pedido.mutate(undefined, { onSuccess: salvarArquivo });
  }

  function imprimir() {
    // A aba é aberta já no clique, antes de esperar a API: aberta depois de um
    // await, o bloqueador de pop-ups do navegador poderia recusá-la.
    const janela = window.open("", "_blank");

    if (janela === null) {
      // Pop-up bloqueado de vez: o arquivo é salvo, e a pessoa imprime por ele.
      baixar();
      return;
    }

    pedido.mutate(undefined, {
      onSuccess: (arquivo) => mostrarNaJanela(janela, arquivo),
      onError: () => janela.close(),
    });
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-slate-600">{rotulo}</span>
        <button
          type="button"
          disabled={pedido.isPending}
          onClick={baixar}
          className={classeDoBotao}
        >
          Baixar
        </button>
        <button
          type="button"
          disabled={pedido.isPending}
          onClick={imprimir}
          className={classeDoBotao}
        >
          Imprimir
        </button>
        {pedido.isPending && (
          <span className="text-xs text-slate-500">Gerando o PDF…</span>
        )}
      </div>
      {pedido.isError && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {mensagemDoErro(pedido.error)}
        </p>
      )}
    </div>
  );
}
