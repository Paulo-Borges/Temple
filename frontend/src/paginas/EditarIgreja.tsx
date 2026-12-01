import { Link, useParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { atualizarIgreja, camposDaIgreja, useIgreja } from "../api/igrejas";
import type { Guid } from "../api/tipos/comum";
import { FormularioDaIgreja } from "../components/FormularioDaIgreja";
import { NaoEncontrada } from "./NaoEncontrada";

// /igrejas/:id/editar
export function EditarIgreja() {
  const { id } = useParams();

  if (id === undefined) {
    return <NaoEncontrada />;
  }

  return <EdicaoDaIgreja id={id} />;
}

function EdicaoDaIgreja({ id }: { id: Guid }) {
  const igreja = useIgreja(id);

  if (igreja.isPending) {
    return <p className="text-sm text-slate-500">Carregando a igreja…</p>;
  }

  if (igreja.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(igreja.error)}</p>
        <Link to="/igrejas" className="mt-3 inline-block font-medium underline">
          Voltar para Igrejas
        </Link>
      </div>
    );
  }

  // O formulário só aparece com os dados na mão: o defaultValues é lido uma vez, na montagem.
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">
        Editar {igreja.data.nome}
      </h2>
      <FormularioDaIgreja
        modo="edicao"
        valoresIniciais={camposDaIgreja(igreja.data)}
        // O PUT só leva o que pode mudar: nome, telefone e endereço.
        salvar={(dados) =>
          atualizarIgreja(id, {
            nome: dados.nome,
            telefone: dados.telefone,
            endereco: dados.endereco,
          })
        }
      />
    </section>
  );
}
