import { Link, useParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { criarFilial, IGREJA_EM_BRANCO, useIgreja } from "../api/igrejas";
import type { Guid } from "../api/tipos/comum";
import { FormularioDaIgreja } from "../components/FormularioDaIgreja";
import { NaoEncontrada } from "./NaoEncontrada";

// /igrejas/:matrizId/filiais/nova
export function NovaFilial() {
  const { matrizId } = useParams();

  // A rota sempre tem o :matrizId, mas o TypeScript não sabe disso.
  if (matrizId === undefined) {
    return <NaoEncontrada />;
  }

  // Os Hooks da página ficam no filho: aqui o id já é string, e nenhum Hook fica condicional.
  return <CadastroDaFilial matrizId={matrizId} />;
}

function CadastroDaFilial({ matrizId }: { matrizId: Guid }) {
  const matriz = useIgreja(matrizId);

  if (matriz.isPending) {
    return <p className="text-sm text-slate-500">Carregando a matriz…</p>;
  }

  if (matriz.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(matriz.error)}</p>
        <Link to="/igrejas" className="mt-3 inline-block font-medium underline">
          Voltar para Igrejas
        </Link>
      </div>
    );
  }

  if (!matriz.data.ehMatriz) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p>
          {matriz.data.nome} é uma filial, e uma filial não pode ter filiais.
        </p>
        <Link to="/igrejas" className="mt-3 inline-block font-medium underline">
          Voltar para Igrejas
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">
        Nova filial de {matriz.data.nome}
      </h2>
      <FormularioDaIgreja
        modo="cadastro"
        valoresIniciais={IGREJA_EM_BRANCO}
        salvar={(dados) => criarFilial(matrizId, dados)}
      />
    </section>
  );
}
