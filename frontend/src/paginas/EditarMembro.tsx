import { Link, useParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { ehGuid } from "../api/formatos";
import { atualizarMembro, camposDoMembro, useMembro } from "../api/membros";
import type { Guid } from "../api/tipos/comum";
import { ROTULOS_DE_CARGO } from "../api/tipos/enums";
import { FormularioDoMembro } from "../components/FormularioDoMembro";
import { NaoEncontrada } from "./NaoEncontrada";

// /membros/:id/editar
export function EditarMembro() {
  const { id } = useParams();

  if (id === undefined || !ehGuid(id)) {
    return <NaoEncontrada />;
  }

  return <EdicaoDoMembro id={id} />;
}

function EdicaoDoMembro({ id }: { id: Guid }) {
  const membro = useMembro(id);

  if (membro.isPending) {
    return <p className="text-sm text-slate-500">Carregando o membro…</p>;
  }

  if (membro.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(membro.error)}</p>
        <Link to="/membros" className="mt-3 inline-block font-medium underline">
          Voltar para Membros
        </Link>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold text-temple-azul">
          Editar {membro.data.nome}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Matrícula {membro.data.matricula} · Cargo:{" "}
          {ROTULOS_DE_CARGO[membro.data.cargoAtual]}. O cargo muda pela
          promoção, não por aqui.
        </p>
      </div>
      <FormularioDoMembro
        modo={{ tipo: "edicao", membroId: id }}
        valoresIniciais={camposDoMembro(membro.data)}
        // O PUT só leva o que pode mudar: nome, endereço e grupo.
        salvar={(dados) =>
          atualizarMembro(id, {
            nome: dados.nome,
            endereco: dados.endereco,
            grupo: dados.grupo,
          })
        }
      />
    </section>
  );
}
