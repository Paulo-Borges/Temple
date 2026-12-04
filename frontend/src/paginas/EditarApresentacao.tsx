import { Link, useParams } from "react-router";
import {
  atualizarApresentacao,
  camposDaApresentacao,
  useApresentacao,
} from "../api/apresentacoes";
import { mensagemDoErro } from "../api/erros";
import { ehGuid } from "../api/formatos";
import type { Guid } from "../api/tipos/comum";
import { FormularioDaApresentacao } from "../components/FormularioDaApresentacao";
import { NaoEncontrada } from "./NaoEncontrada";

// /registros/apresentacoes/:id/editar
export function EditarApresentacao() {
  const { id } = useParams();

  if (id === undefined || !ehGuid(id)) {
    return <NaoEncontrada />;
  }

  return <EdicaoDaApresentacao id={id} />;
}

function EdicaoDaApresentacao({ id }: { id: Guid }) {
  const apresentacao = useApresentacao(id);

  if (apresentacao.isPending) {
    return <p className="text-sm text-slate-500">Carregando a apresentação…</p>;
  }

  if (apresentacao.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(apresentacao.error)}</p>
        <Link
          to="/registros"
          className="mt-3 inline-block font-medium underline"
        >
          Voltar para Registros
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-temple-azul">
          Corrigir a apresentação de {apresentacao.data.nomeDaCrianca}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          A igreja não muda. Depois que o certificado for emitido, a
          apresentação não pode mais ser corrigida.
        </p>
      </div>
      <FormularioDaApresentacao
        modo={{ tipo: "edicao" }}
        valoresIniciais={camposDaApresentacao(apresentacao.data)}
        // O PUT leva tudo, menos a igreja.
        salvar={(dados) =>
          atualizarApresentacao(id, {
            nomeDaCrianca: dados.nomeDaCrianca,
            dataNascimentoDaCrianca: dados.dataNascimentoDaCrianca,
            nomeDoPai: dados.nomeDoPai,
            nomeDaMae: dados.nomeDaMae,
            dataApresentacao: dados.dataApresentacao,
            oficiante: dados.oficiante,
          })
        }
      />
    </section>
  );
}
