import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router";
import { mensagemDoErro } from "../api/erros";
import {
  ativarIgreja,
  CHAVE_DAS_IGREJAS,
  desativarIgreja,
  useIgrejas,
} from "../api/igrejas";
import type { IgrejaResponse } from "../api/tipos/igrejas";
import { usePode } from "../autenticacao/permissoes";

const classeDaAcao =
  "rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60";

export function Igrejas() {
  const consulta = useIgrejas();
  const pode = usePode();
  const podeGerenciar = pode("Igrejas.Gerenciar");

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">Igrejas</h2>
        <div className="flex items-center gap-3">
          {/* isFetching: há uma chamada em andamento, inclusive a atualização em segundo plano. */}
          {consulta.isFetching && (
            <span className="text-xs text-slate-500">Atualizando…</span>
          )}
          {podeGerenciar && (
            <Link
              to="/igrejas/nova"
              className="rounded-md bg-temple-azul px-3 py-1.5 text-sm font-medium text-white hover:bg-temple-azul/90"
            >
              Nova matriz
            </Link>
          )}
        </div>
      </div>
      <p className="mt-2 text-sm text-slate-600">
        A matriz e as filiais que o seu perfil pode ver.
      </p>

      <div className="mt-6">
        <ConteudoDasIgrejas consulta={consulta} podeGerenciar={podeGerenciar} />
      </div>
    </section>
  );
}

type ConteudoDasIgrejasProps = {
  consulta: ReturnType<typeof useIgrejas>;
  podeGerenciar: boolean;
};

// Os quatro estados de toda tela que consome API: carregando, erro, vazio e sucesso.
function ConteudoDasIgrejas({
  consulta,
  podeGerenciar,
}: ConteudoDasIgrejasProps) {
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
        <CartaoDeIgreja
          key={igreja.id}
          igreja={igreja}
          podeGerenciar={podeGerenciar}
        />
      ))}
    </ul>
  );
}

type CartaoDeIgrejaProps = {
  igreja: IgrejaResponse;
  podeGerenciar: boolean;
};

function CartaoDeIgreja({ igreja, podeGerenciar }: CartaoDeIgrejaProps) {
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
      {podeGerenciar && <AcoesDaIgreja igreja={igreja} />}
    </li>
  );
}

// Cada cartão tem a sua mutação: o "Salvando…" e o erro aparecem só nele.
function AcoesDaIgreja({ igreja }: { igreja: IgrejaResponse }) {
  const clienteDeConsultas = useQueryClient();

  const situacao = useMutation({
    mutationFn: () =>
      igreja.ativa ? desativarIgreja(igreja.id) : ativarIgreja(igreja.id),
    // Devolver a promessa faz a mutação esperar a lista buscar de novo:
    // o botão só volta quando o cartão já mostra a situação nova.
    onSuccess: () =>
      clienteDeConsultas.invalidateQueries({ queryKey: CHAVE_DAS_IGREJAS }),
  });

  return (
    <div className="mt-4">
      <div className="flex flex-wrap gap-2">
        <Link to={`/igrejas/${igreja.id}/editar`} className={classeDaAcao}>
          Editar
        </Link>
        {igreja.ehMatriz && (
          <Link
            to={`/igrejas/${igreja.id}/filiais/nova`}
            className={classeDaAcao}
          >
            Nova filial
          </Link>
        )}
        <button
          type="button"
          disabled={situacao.isPending}
          onClick={() => situacao.mutate()}
          className={classeDaAcao}
        >
          {situacao.isPending
            ? "Salvando…"
            : igreja.ativa
              ? "Desativar"
              : "Ativar"}
        </button>
      </div>
      {situacao.isError && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {mensagemDoErro(situacao.error)}
        </p>
      )}
    </div>
  );
}
