import { Link } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { useIgrejas } from "../api/igrejas";
import { FormularioDoLancamento } from "../components/FormularioDoLancamento";

// /financeiro/novo. O <select> de igreja precisa da lista antes de o formulário montar.
export function NovoLancamento() {
  const igrejas = useIgrejas();

  if (igrejas.isPending) {
    return <p className="text-sm text-slate-500">Carregando as igrejas…</p>;
  }

  if (igrejas.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(igrejas.error)}</p>
        <Link
          to="/financeiro"
          className="mt-3 inline-block font-medium underline"
        >
          Voltar para o Financeiro
        </Link>
      </div>
    );
  }

  // A API recusa lançamento em igreja inativa (422): ela nem aparece na lista.
  const opcoesDeIgreja = igrejas.data
    .filter((igreja) => igreja.ativa)
    .map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }));

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">
        Novo lançamento
      </h2>
      <FormularioDoLancamento opcoesDeIgreja={opcoesDeIgreja} />
    </section>
  );
}
