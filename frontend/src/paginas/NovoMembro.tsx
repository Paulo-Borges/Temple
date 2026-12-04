import { Link } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { useIgrejas } from "../api/igrejas";
import { criarMembro, MEMBRO_EM_BRANCO } from "../api/membros";
import { FormularioDoMembro } from "../components/FormularioDoMembro";

// /membros/novo. O <select> de igreja precisa da lista antes de o formulário montar.
export function NovoMembro() {
  const igrejas = useIgrejas();

  if (igrejas.isPending) {
    return <p className="text-sm text-slate-500">Carregando as igrejas…</p>;
  }

  if (igrejas.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(igrejas.error)}</p>
        <Link to="/membros" className="mt-3 inline-block font-medium underline">
          Voltar para Membros
        </Link>
      </div>
    );
  }

  // A API recusa membro novo em igreja inativa (422): ela nem aparece na lista.
  const opcoesDeIgreja = igrejas.data
    .filter((igreja) => igreja.ativa)
    .map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }));

  if (opcoesDeIgreja.length === 0) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p>Não há nenhuma igreja ativa para receber o membro.</p>
        <Link to="/membros" className="mt-3 inline-block font-medium underline">
          Voltar para Membros
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">Novo membro</h2>
      <FormularioDoMembro
        modo={{ tipo: "cadastro", opcoesDeIgreja }}
        valoresIniciais={MEMBRO_EM_BRANCO}
        salvar={criarMembro}
      />
    </section>
  );
}
