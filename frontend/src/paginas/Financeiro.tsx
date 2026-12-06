import { Link, useSearchParams } from "react-router";
import { z } from "zod";
import { mensagemDoErro } from "../api/erros";
import { ehGuid, formatarData, formatarReais } from "../api/formatos";
import { resumoDoLancamento, useLancamentos } from "../api/lancamentos";
import type { FiltrosDosLancamentos } from "../api/lancamentos";
import type { LancamentoResponse } from "../api/tipos/financeiro";
import {
  ROTULOS_DE_FORMA_DE_PAGAMENTO,
  ROTULOS_DE_TIPO_DE_LANCAMENTO,
  TIPOS_DE_LANCAMENTO,
} from "../api/tipos/enums";
import type { TipoLancamento } from "../api/tipos/enums";
import { usePode } from "../autenticacao/permissoes";
import {
  classeDoFiltro,
  FiltroDeIgreja,
  FiltroDeSelecao,
} from "../components/Filtros";
import { Paginacao } from "../components/Paginacao";

const OPCOES_DE_TIPO = TIPOS_DE_LANCAMENTO.map((tipo) => ({
  valor: tipo,
  rotulo: ROTULOS_DE_TIPO_DE_LANCAMENTO[tipo],
}));

function ehTipoDeLancamento(texto: string): texto is TipoLancamento {
  const tipos: readonly string[] = TIPOS_DE_LANCAMENTO;

  return tipos.includes(texto);
}

function ehData(texto: string | null): texto is string {
  return texto !== null && z.iso.date().safeParse(texto).success;
}

// Os filtros vêm da URL e são conferidos, como na lista de Membros.
function filtrosDaUrl(parametros: URLSearchParams): FiltrosDosLancamentos {
  const igrejaId = parametros.get("igrejaId");
  const de = parametros.get("de");
  const ate = parametros.get("ate");
  const tipo = parametros.get("tipo");
  const pagina = Number(parametros.get("pagina"));

  return {
    igrejaId: igrejaId !== null && ehGuid(igrejaId) ? igrejaId : null,
    de: ehData(de) ? de : null,
    ate: ehData(ate) ? ate : null,
    tipo: tipo !== null && ehTipoDeLancamento(tipo) ? tipo : null,
    // Sem o parâmetro, os estornados aparecem (o padrão da API).
    incluirEstornados: parametros.get("estornados") !== "nao",
    pagina: Number.isInteger(pagina) && pagina >= 1 ? pagina : 1,
  };
}

type Filtro = "igrejaId" | "de" | "ate" | "tipo" | "estornados";

export function Financeiro() {
  const [parametros, setParametros] = useSearchParams();
  const pode = usePode();

  const filtros = filtrosDaUrl(parametros);
  // "Até" antes de "De" a API recusaria (400): o filtro de "Até" fica de fora, e a tela avisa.
  const periodoInvertido =
    filtros.de !== null && filtros.ate !== null && filtros.ate < filtros.de;
  const consulta = useLancamentos(
    periodoInvertido ? { ...filtros, ate: null } : filtros,
  );

  function mudarFiltro(filtro: Filtro, valor: string) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);

      if (valor === "") {
        novos.delete(filtro);
      } else {
        novos.set(filtro, valor);
      }

      novos.delete("pagina");

      return novos;
    });
  }

  function irParaPagina(pagina: number) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);
      novos.set("pagina", String(pagina));

      return novos;
    });
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">Financeiro</h2>
        <div className="flex items-center gap-3">
          {consulta.isFetching && (
            <span className="text-xs text-slate-500">Atualizando…</span>
          )}
          <Link
            to="/financeiro/relatorio"
            className="text-sm font-medium text-temple-azul underline hover:no-underline"
          >
            Relatório
          </Link>
          <Link
            to="/financeiro/fechamentos"
            className="text-sm font-medium text-temple-azul underline hover:no-underline"
          >
            Fechamentos
          </Link>
          <Link
            to="/financeiro/novo"
            className="rounded-md bg-temple-azul px-3 py-1.5 text-sm font-medium text-white hover:bg-temple-azul/90"
          >
            Novo lançamento
          </Link>
        </div>
      </div>

      <div
        role="search"
        className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        {pode("Igrejas.Ver") && (
          <FiltroDeIgreja
            valor={filtros.igrejaId === null ? "" : filtros.igrejaId}
            aoMudar={(valor) => mudarFiltro("igrejaId", valor)}
          />
        )}
        <FiltroDeSelecao
          rotulo="Tipo"
          valor={filtros.tipo === null ? "" : filtros.tipo}
          opcoes={OPCOES_DE_TIPO}
          textoDaOpcaoVazia="Todos os tipos"
          aoMudar={(valor) => mudarFiltro("tipo", valor)}
        />
        <label className="block text-sm font-medium">
          De
          <input
            type="date"
            value={filtros.de === null ? "" : filtros.de}
            onChange={(evento) => mudarFiltro("de", evento.target.value)}
            className={classeDoFiltro}
          />
        </label>
        <label className="block text-sm font-medium">
          Até
          <input
            type="date"
            value={filtros.ate === null ? "" : filtros.ate}
            onChange={(evento) => mudarFiltro("ate", evento.target.value)}
            className={classeDoFiltro}
          />
        </label>
        <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
          <input
            type="checkbox"
            checked={filtros.incluirEstornados}
            onChange={(evento) =>
              mudarFiltro("estornados", evento.target.checked ? "" : "nao")
            }
            className="size-4 accent-temple-azul"
          />
          Mostrar os estornados
        </label>
      </div>

      {periodoInvertido && (
        <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
          A data final é anterior à inicial: o filtro &quot;Até&quot; foi
          ignorado.
        </p>
      )}

      <div className="mt-6">
        <ConteudoDosLancamentos
          consulta={consulta}
          irParaPagina={irParaPagina}
        />
      </div>
    </section>
  );
}

type ConteudoDosLancamentosProps = {
  consulta: ReturnType<typeof useLancamentos>;
  irParaPagina: (pagina: number) => void;
};

function ConteudoDosLancamentos({
  consulta,
  irParaPagina,
}: ConteudoDosLancamentosProps) {
  if (consulta.isPending) {
    return <p className="text-sm text-slate-500">Carregando lançamentos…</p>;
  }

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

  const { itens, pagina, totalItens, totalPaginas } = consulta.data;

  if (totalItens === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Nenhum lançamento encontrado com esses filtros.
      </p>
    );
  }

  if (itens.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        <p>
          A página {pagina} não existe: a lista tem {totalPaginas}{" "}
          {totalPaginas === 1 ? "página" : "páginas"}.
        </p>
        <button
          type="button"
          onClick={() => irParaPagina(1)}
          className="mt-3 font-medium text-temple-azul underline hover:no-underline"
        >
          Ir para a primeira página
        </button>
      </div>
    );
  }

  return (
    <div className={consulta.isPlaceholderData ? "opacity-60" : undefined}>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-2">
                Data
              </th>
              <th scope="col" className="px-4 py-2">
                Tipo
              </th>
              <th scope="col" className="px-4 py-2">
                Detalhe
              </th>
              <th scope="col" className="px-4 py-2">
                Forma
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Valor
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {itens.map((lancamento) => (
              <LinhaDoLancamento key={lancamento.id} lancamento={lancamento} />
            ))}
          </tbody>
        </table>
      </div>
      <Paginacao
        pagina={pagina}
        totalPaginas={totalPaginas}
        totalItens={totalItens}
        nomeNoSingular="lançamento"
        nomeNoPlural="lançamentos"
        bloqueada={consulta.isPlaceholderData}
        irParaPagina={irParaPagina}
      />
    </div>
  );
}

function LinhaDoLancamento({ lancamento }: { lancamento: LancamentoResponse }) {
  const entrada = lancamento.natureza === "Entrada";

  return (
    <tr>
      <td className="px-4 py-2 whitespace-nowrap tabular-nums">
        {formatarData(lancamento.data)}
      </td>
      <td className="px-4 py-2 whitespace-nowrap">
        {ROTULOS_DE_TIPO_DE_LANCAMENTO[lancamento.tipo]}
        {lancamento.estornado && (
          <span className="ml-2 rounded-full bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700">
            Estornado
          </span>
        )}
      </td>
      <td className="px-4 py-2">
        <Link
          to={`/financeiro/${lancamento.id}`}
          className="font-medium text-temple-azul hover:underline"
        >
          {resumoDoLancamento(lancamento)}
        </Link>
      </td>
      <td className="px-4 py-2 text-slate-600">
        {ROTULOS_DE_FORMA_DE_PAGAMENTO[lancamento.formaPagamento]}
      </td>
      {/* Entrada em verde com "+", saída em vermelho com "−"; o estornado, riscado. */}
      <td
        className={`px-4 py-2 text-right whitespace-nowrap tabular-nums ${
          lancamento.estornado
            ? "text-slate-400 line-through"
            : entrada
              ? "text-emerald-700"
              : "text-red-700"
        }`}
      >
        {entrada ? "+ " : "− "}
        {formatarReais(lancamento.valor)}
      </td>
    </tr>
  );
}
