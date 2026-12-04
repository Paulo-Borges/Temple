import { Link, useParams } from "react-router";
import { useBatismo } from "../api/batismos";
import { mensagemDoErro } from "../api/erros";
import { ehGuid } from "../api/formatos";
import { useMembro } from "../api/membros";
import type { Guid } from "../api/tipos/comum";
import { FormularioDoBatismo } from "../components/FormularioDoBatismo";
import { NaoEncontrada } from "./NaoEncontrada";

// /membros/:id/batismo: registra o batismo, ou corrige o que já existe.
export function BatismoDoMembro() {
  const { id } = useParams();

  if (id === undefined || !ehGuid(id)) {
    return <NaoEncontrada />;
  }

  return <PaginaDoBatismo membroId={id} />;
}

function PaginaDoBatismo({ membroId }: { membroId: Guid }) {
  // Duas consultas em paralelo: o formulário precisa das duas (o nascimento do
  // membro para o Zod, e o batismo para saber se registra ou corrige).
  const membro = useMembro(membroId);
  const batismo = useBatismo(membroId);

  if (membro.isPending || batismo.isPending) {
    return <p className="text-sm text-slate-500">Carregando…</p>;
  }

  if (membro.isError || batismo.isError) {
    const erro = membro.isError ? membro.error : batismo.error;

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
  const voltar = (
    <Link
      to={`/membros/${dados.id}`}
      className="mt-3 inline-block font-medium underline"
    >
      Voltar para a ficha
    </Link>
  );

  // A API recusaria (422): melhor avisar antes de a pessoa preencher.
  if (batismo.data === null && !dados.ativo) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p>
          {dados.nome} está desativado, e não é possível registrar o batismo de
          um membro desativado.
        </p>
        {voltar}
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-temple-azul">
          {batismo.data === null ? "Registrar o batismo" : "Corrigir o batismo"}{" "}
          de {dados.nome}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Depois que o certificado for emitido, o batismo não pode mais ser
          corrigido.
        </p>
      </div>
      <FormularioDoBatismo membro={dados} batismo={batismo.data} />
    </section>
  );
}
