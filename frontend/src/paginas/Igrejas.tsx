import { mensagemDoErro } from "../api/erros";
import { useIgrejas } from "../api/igrejas";
import type { IgrejaResponse } from "../api/tipos/igrejas";

export function Igrejas() {
  const consulta = useIgrejas();

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">Igrejas</h2>
        {/* isFetching: há uma chamada em andamento, inclusive a atualização em segundo plano. */}
        {consulta.isFetching && (
          <span className="text-xs text-slate-500">Atualizando…</span>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-600">
        A matriz e as filiais que o seu perfil pode ver.
      </p>

      <div className="mt-6">
        <ConteudoDasIgrejas consulta={consulta} />
      </div>
    </section>
  );
}

type ConteudoDasIgrejasProps = {
  consulta: ReturnType<typeof useIgrejas>;
};

// Os quatro estados de toda tela que consome API: carregando, erro, vazio e sucesso.
function ConteudoDasIgrejas({ consulta }: ConteudoDasIgrejasProps) {
  // isPending: ainda não há nenhum dado (a primeira carga).
  if (consulta.isPending) {
    return <p className="text-sm text-slate-500">Carregando igrejas…</p>;
  }

  // Depois do if acima, o TypeScript sabe que error não é null aqui.
  if (consulta.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(consulta.error)}</p>
        <button
          type="button"
          onClick={() => void consulta.refetch()}
          className="mt-3 rounded-md bg-red-700 px-3 py-1.5 font-medium text-white hover:bg-red-800"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  // Aqui consulta.data já é readonly IgrejaResponse[], sem undefined.
  if (consulta.data.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Nenhuma igreja cadastrada.
      </p>
    );
  }

  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {consulta.data.map((igreja) => (
        <CartaoDeIgreja key={igreja.id} igreja={igreja} />
      ))}
    </ul>
  );
}

function CartaoDeIgreja({ igreja }: { igreja: IgrejaResponse }) {
  return (
    <li className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-semibold text-temple-dourado">{igreja.nome}</h3>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
          {igreja.ehMatriz ? "Matriz" : "Filial"}
        </span>
        {!igreja.ativa && (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
            Inativa
          </span>
        )}
      </div>
      <p className="mt-2 text-sm text-slate-600">
        {igreja.endereco.cidade}/{igreja.endereco.uf} · {igreja.telefone}
      </p>
    </li>
  );
}
