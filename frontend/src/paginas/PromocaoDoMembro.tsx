import { Link, useParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { ehGuid, formatarData } from "../api/formatos";
import { useHistoricoDeCargos, useMembro } from "../api/membros";
import type { DataIso, Guid } from "../api/tipos/comum";
import { ROTULOS_DE_CARGO } from "../api/tipos/enums";
import { FormularioDaPromocao } from "../components/FormularioDaPromocao";
import { NaoEncontrada } from "./NaoEncontrada";

// /membros/:id/promocao: promove ou rebaixa o cargo.
export function PromocaoDoMembro() {
  const { id } = useParams();

  if (id === undefined || !ehGuid(id)) {
    return <NaoEncontrada />;
  }

  return <PaginaDaPromocao membroId={id} />;
}

function PaginaDaPromocao({ membroId }: { membroId: Guid }) {
  // O membro (cargo atual e nascimento) e o histórico (a data da última mudança).
  const membro = useMembro(membroId);
  const historico = useHistoricoDeCargos(membroId);

  if (membro.isPending || historico.isPending) {
    return <p className="text-sm text-slate-500">Carregando…</p>;
  }

  if (membro.isError || historico.isError) {
    const erro = membro.isError ? membro.error : historico.error;

    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(erro)}</p>
        <Link to="/membros" className="mt-3 inline-block font-medium underline">
          Voltar para Membros
        </Link>
      </div>
    );
  }

  const dados = membro.data;

  // A API recusaria (422): melhor avisar antes de a pessoa preencher.
  if (!dados.ativo) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p>
          {dados.nome} está desativado, e um membro desativado não pode mudar de
          cargo.
        </p>
        <Link
          to={`/membros/${dados.id}`}
          className="mt-3 inline-block font-medium underline"
        >
          Voltar para a ficha
        </Link>
      </div>
    );
  }

  // A maior data do histórico: a nova mudança não pode ser anterior a ela.
  const ultimaMudanca = historico.data.reduce<DataIso | null>(
    (maior, mudanca) =>
      maior === null || mudanca.dataPromocao > maior
        ? mudanca.dataPromocao
        : maior,
    null,
  );

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-temple-azul">
          Mudar o cargo de {dados.nome}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Cargo atual: {ROTULOS_DE_CARGO[dados.cargoAtual]}.
          {ultimaMudanca !== null &&
            ` Última mudança em ${formatarData(ultimaMudanca)}.`}
        </p>
      </div>
      <FormularioDaPromocao membro={dados} ultimaMudanca={ultimaMudanca} />
    </section>
  );
}
