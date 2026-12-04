import { Link } from "react-router";
import {
  APRESENTACAO_EM_BRANCO,
  criarApresentacao,
} from "../api/apresentacoes";
import { mensagemDoErro } from "../api/erros";
import { useIgrejas } from "../api/igrejas";
import { FormularioDaApresentacao } from "../components/FormularioDaApresentacao";

// /registros/apresentacoes/nova
export function NovaApresentacao() {
  const igrejas = useIgrejas();

  if (igrejas.isPending) {
    return <p className="text-sm text-slate-500">Carregando as igrejas…</p>;
  }

  if (igrejas.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(igrejas.error)}</p>
        <Link
          to="/registros"
          className="mt-3 inline-block font-medium underline"
        >
          Voltar para Registros
        </Link>
      </div>
    );
  }

  // A API recusa apresentação em igreja inativa (422): ela nem aparece na lista.
  const opcoesDeIgreja = igrejas.data
    .filter((igreja) => igreja.ativa)
    .map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }));

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">
        Nova apresentação de criança
      </h2>
      <FormularioDaApresentacao
        modo={{ tipo: "cadastro", opcoesDeIgreja }}
        valoresIniciais={APRESENTACAO_EM_BRANCO}
        salvar={criarApresentacao}
      />
    </section>
  );
}
