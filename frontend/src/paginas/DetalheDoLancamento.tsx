import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { useForm } from "react-hook-form";
import { Link, useParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import {
  ehGuid,
  formatarData,
  formatarDataEHora,
  formatarReais,
} from "../api/formatos";
import {
  CHAVE_DOS_LANCAMENTOS,
  esquemaDoEstorno,
  estornarLancamento,
  obterReciboDoDizimo,
  resumoDoLancamento,
  useLancamento,
} from "../api/lancamentos";
import type { Guid } from "../api/tipos/comum";
import {
  ROTULOS_DE_CATEGORIA,
  ROTULOS_DE_FORMA_DE_PAGAMENTO,
  ROTULOS_DE_TIPO_DE_LANCAMENTO,
} from "../api/tipos/enums";
import type { LancamentoResponse } from "../api/tipos/financeiro";
import { usePode } from "../autenticacao/permissoes";
import { AcoesDoPdf } from "../components/AcoesDoPdf";
import { CampoDeAreaDeTexto } from "../components/CamposDoFormulario";
import { mostrarErroDaApi } from "../formularios/errosDaApi";
import { NaoEncontrada } from "./NaoEncontrada";

// /financeiro/:id
export function DetalheDoLancamento() {
  const { id } = useParams();

  if (id === undefined || !ehGuid(id)) {
    return <NaoEncontrada />;
  }

  return <FichaDoLancamento id={id} />;
}

function FichaDoLancamento({ id }: { id: Guid }) {
  const lancamento = useLancamento(id);
  const pode = usePode();

  if (lancamento.isPending) {
    return <p className="text-sm text-slate-500">Carregando o lançamento…</p>;
  }

  if (lancamento.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(lancamento.error)}</p>
        <Link
          to="/financeiro"
          className="mt-3 inline-block font-medium underline"
        >
          Voltar para o Financeiro
        </Link>
      </div>
    );
  }

  const dados = lancamento.data;
  const entrada = dados.natureza === "Entrada";

  return (
    <section className="space-y-6">
      <div>
        <Link
          to="/financeiro"
          className="text-sm font-medium text-temple-azul underline hover:no-underline"
        >
          ← Financeiro
        </Link>
        <div className="mt-2 flex flex-wrap items-baseline gap-3">
          <h2 className="text-lg font-semibold text-temple-azul">
            {ROTULOS_DE_TIPO_DE_LANCAMENTO[dados.tipo]}:{" "}
            {resumoDoLancamento(dados)}
          </h2>
          <span
            className={`text-lg font-semibold tabular-nums ${
              dados.estornado
                ? "text-slate-400 line-through"
                : entrada
                  ? "text-emerald-700"
                  : "text-red-700"
            }`}
          >
            {entrada ? "+ " : "− "}
            {formatarReais(dados.valor)}
          </span>
        </div>
      </div>

      <dl className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 text-sm shadow-sm sm:grid-cols-2">
        <Item rotulo="Data">{formatarData(dados.data)}</Item>
        <Item rotulo="Forma de pagamento">
          {ROTULOS_DE_FORMA_DE_PAGAMENTO[dados.formaPagamento]}
        </Item>
        {dados.membroId !== null && (
          <Item rotulo="Membro">
            {pode("Membros.Ver") ? (
              <Link
                to={`/membros/${dados.membroId}`}
                className="text-temple-azul underline hover:no-underline"
              >
                {dados.nomeDoMembro === null
                  ? "Abrir a ficha"
                  : dados.nomeDoMembro}
              </Link>
            ) : (
              dados.nomeDoMembro
            )}
          </Item>
        )}
        {dados.categoria !== null && (
          <Item rotulo="Categoria">
            {ROTULOS_DE_CATEGORIA[dados.categoria]}
          </Item>
        )}
        {dados.descricao !== null && (
          <Item
            rotulo={
              dados.tipo === "Dizimo" || dados.tipo === "Oferta"
                ? "Observação"
                : "Descrição"
            }
          >
            {dados.descricao}
          </Item>
        )}
        <Item rotulo="Registrado por">
          {dados.registradoPorNome} em {formatarDataEHora(dados.registradoEm)}
        </Item>
      </dl>

      {/* O recibo existe só para o dízimo que não foi estornado. */}
      {dados.tipo === "Dizimo" && !dados.estornado && (
        <AcoesDoPdf
          rotulo="Recibo do dízimo"
          obter={() => obterReciboDoDizimo(dados.id)}
        />
      )}

      <Estorno lancamento={dados} podeEstornar={pode("Financeiro.Estornar")} />
    </section>
  );
}

function Item({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-slate-500">{rotulo}</dt>
      <dd className="mt-1 text-slate-800">{children}</dd>
    </div>
  );
}

type EstornoProps = {
  lancamento: LancamentoResponse;
  podeEstornar: boolean;
};

function Estorno({ lancamento, podeEstornar }: EstornoProps) {
  if (
    lancamento.estornado &&
    lancamento.estornadoPorNome !== null &&
    lancamento.estornadoEm !== null
  ) {
    return (
      <div className="rounded-lg border border-slate-300 bg-slate-50 p-4 text-sm">
        <p className="font-medium text-slate-800">Lançamento estornado</p>
        <p className="mt-1 text-slate-600">
          Por {lancamento.estornadoPorNome} em{" "}
          {formatarDataEHora(lancamento.estornadoEm)}.
        </p>
        {lancamento.motivoDoEstorno !== null && (
          <p className="mt-1 text-slate-600">
            Motivo: {lancamento.motivoDoEstorno}
          </p>
        )}
      </div>
    );
  }

  // Só o Pastor estorna (Financeiro.Estornar).
  if (lancamento.estornado || !podeEstornar) {
    return null;
  }

  return <FormularioDoEstorno lancamentoId={lancamento.id} />;
}

function FormularioDoEstorno({ lancamentoId }: { lancamentoId: Guid }) {
  const clienteDeConsultas = useQueryClient();

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      resolver: zodResolver(esquemaDoEstorno),
      defaultValues: { motivo: "" },
    });

  const estorno = useMutation({
    mutationFn: (motivo: string) =>
      estornarLancamento(lancamentoId, { motivo }),
    // A ficha e a lista buscam de novo: o lançamento passa a aparecer estornado.
    onSuccess: () =>
      clienteDeConsultas.invalidateQueries({ queryKey: CHAVE_DOS_LANCAMENTOS }),
    // O mês fechado (422) vai para o topo; o 400 do motivo, para o campo.
    onError: (erro) =>
      mostrarErroDaApi(
        erro,
        setError,
        (chave): chave is "motivo" => chave === "motivo",
        null,
      ),
  });

  const erroGeral = formState.errors.root;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((dados) => estorno.mutate(dados.motivo))}
      className="space-y-3 rounded-lg border border-red-200 bg-white p-4 shadow-sm"
    >
      <h3 className="font-semibold text-red-800">Estornar o lançamento</h3>
      <p className="text-sm text-slate-600">
        O estorno não apaga o lançamento: ele continua na lista, marcado como
        estornado, e deixa de contar no saldo.
      </p>
      {erroGeral !== undefined && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {erroGeral.message}
        </p>
      )}
      <CampoDeAreaDeTexto
        rotulo="Motivo"
        rows={2}
        registro={register("motivo")}
        erro={getFieldState("motivo", formState).error}
      />
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={estorno.isPending}
          className="rounded-md bg-red-700 px-4 py-2 text-sm font-medium text-white hover:bg-red-800 disabled:opacity-60"
        >
          {estorno.isPending ? "Estornando…" : "Estornar"}
        </button>
      </div>
    </form>
  );
}
