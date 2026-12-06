import { Link, useSearchParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import {
  compararMeses,
  ehGuid,
  formatarReais,
  mesAtual,
  nomeDoMesDoAno,
} from "../api/formatos";
import type { MesDoAno } from "../api/formatos";
import { useIgrejas } from "../api/igrejas";
import {
  useRelatorioConsolidado,
  useRelatorioMensal,
} from "../api/relatoriosFinanceiros";
import type { FiltrosDoRelatorio } from "../api/relatoriosFinanceiros";
import type { Guid } from "../api/tipos/comum";
import {
  ROTULOS_DE_CATEGORIA,
  ROTULOS_DE_TIPO_DE_LANCAMENTO,
} from "../api/tipos/enums";
import { FiltroDeSelecao } from "../components/Filtros";
import { SeletorDeMes } from "../components/SeletorDeMes";
import { TotaisDoMes } from "../components/TotaisDoMes";

type Visao = "igreja" | "consolidado";

type FiltrosDaPagina = {
  igrejaId: Guid | null;
  mes: MesDoAno;
  visao: Visao;
};

// A igreja, o mês e a visão vêm da URL. Um mês inválido ou no futuro vira o mês atual.
function filtrosDaUrl(
  parametros: URLSearchParams,
  maximo: MesDoAno,
): FiltrosDaPagina {
  const igrejaId = parametros.get("igrejaId");
  const ano = Number(parametros.get("ano"));
  const mes = Number(parametros.get("mes"));
  const mesValido =
    Number.isInteger(ano) &&
    ano >= 1900 &&
    Number.isInteger(mes) &&
    mes >= 1 &&
    mes <= 12 &&
    compararMeses({ ano, mes }, maximo) <= 0;

  return {
    igrejaId: igrejaId !== null && ehGuid(igrejaId) ? igrejaId : null,
    mes: mesValido ? { ano, mes } : maximo,
    visao: parametros.get("visao") === "consolidado" ? "consolidado" : "igreja",
  };
}

const classeDoBotao =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50";

export function RelatorioFinanceiro() {
  const [parametros, setParametros] = useSearchParams();
  const igrejas = useIgrejas();
  const maximo = mesAtual();
  const { igrejaId, mes, visao } = filtrosDaUrl(parametros, maximo);

  function mudar(chave: "igrejaId" | "visao", valor: string) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);

      if (valor === "") {
        novos.delete(chave);
      } else {
        novos.set(chave, valor);
      }

      return novos;
    });
  }

  function irParaMes(novoMes: MesDoAno) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);
      novos.set("ano", String(novoMes.ano));
      novos.set("mes", String(novoMes.mes));

      return novos;
    });
  }

  const opcoesDeIgreja = igrejas.isSuccess
    ? igrejas.data.map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }))
    : [];
  const igreja = igrejas.isSuccess
    ? igrejas.data.find((item) => item.id === igrejaId)
    : undefined;
  // O consolidado é da matriz com as filiais (a API recusa uma filial com 422).
  const ehMatriz = igreja !== undefined && igreja.ehMatriz;
  const verConsolidado = visao === "consolidado" && ehMatriz;

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">
          Relatório financeiro
        </h2>
        {/* print:hidden: na folha impressa, só o relatório. */}
        <div className="flex items-center gap-3 print:hidden">
          <Link
            to="/financeiro"
            className="text-sm font-medium text-temple-azul underline hover:no-underline"
          >
            ← Lançamentos
          </Link>
          <button
            type="button"
            disabled={igrejaId === null}
            onClick={() => window.print()}
            className={classeDoBotao}
          >
            Imprimir
          </button>
        </div>
      </div>

      <div
        role="search"
        className="flex flex-wrap items-end gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm print:hidden"
      >
        <div className="w-full sm:w-64">
          <FiltroDeSelecao
            rotulo="Igreja"
            valor={igrejaId === null ? "" : igrejaId}
            opcoes={opcoesDeIgreja}
            textoDaOpcaoVazia="Selecione"
            aoMudar={(valor) => mudar("igrejaId", valor)}
          />
        </div>
        <SeletorDeMes
          rotulo="Mês do relatório"
          valor={mes}
          aoMudar={irParaMes}
          maximo={maximo}
        />
        {ehMatriz && (
          // aria-pressed: o leitor de tela anuncia qual dos dois botões está ligado.
          <div role="group" aria-label="Visão" className="flex gap-1">
            <button
              type="button"
              aria-pressed={!verConsolidado}
              onClick={() => mudar("visao", "")}
              className={`${classeDoBotao} aria-pressed:border-temple-azul aria-pressed:bg-temple-azul aria-pressed:text-white`}
            >
              Só esta igreja
            </button>
            <button
              type="button"
              aria-pressed={verConsolidado}
              onClick={() => mudar("visao", "consolidado")}
              className={`${classeDoBotao} aria-pressed:border-temple-azul aria-pressed:bg-temple-azul aria-pressed:text-white`}
            >
              Matriz e filiais
            </button>
          </div>
        )}
      </div>

      {igrejaId === null ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          Escolha a igreja para ver o relatório.
        </p>
      ) : verConsolidado ? (
        <RelatorioConsolidado
          filtros={{ igrejaId, ano: mes.ano, mes: mes.mes }}
        />
      ) : (
        <RelatorioMensal filtros={{ igrejaId, ano: mes.ano, mes: mes.mes }} />
      )}
    </section>
  );
}

function Carregando() {
  return <p className="text-sm text-slate-500">Carregando o relatório…</p>;
}

function Falha({ erro }: { erro: Error }) {
  return (
    <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      {mensagemDoErro(erro)}
    </p>
  );
}

function RelatorioMensal({ filtros }: { filtros: FiltrosDoRelatorio }) {
  const relatorio = useRelatorioMensal(filtros);

  if (relatorio.isPending) {
    return <Carregando />;
  }

  if (relatorio.isError) {
    return <Falha erro={relatorio.error} />;
  }

  const dados = relatorio.data;

  return (
    <div className="space-y-6">
      {/* O título vai para a folha impressa: de que igreja e de que mês. */}
      <h3 className="font-semibold text-slate-800">
        {dados.nomeDaIgreja} ·{" "}
        <span className="first-letter:uppercase">
          {nomeDoMesDoAno({ ano: dados.ano, mes: dados.mes })}
        </span>
      </h3>
      <TotaisDoMes
        saldoAnterior={dados.saldoAnterior}
        totalEntradas={dados.totalEntradas}
        totalSaidas={dados.totalSaidas}
        saldoFinal={dados.saldoFinal}
      />
      <div className="grid gap-6 sm:grid-cols-2">
        <TabelaDeTotais
          titulo="Entradas por tipo"
          linhas={dados.entradasPorTipo.map((item) => ({
            rotulo: ROTULOS_DE_TIPO_DE_LANCAMENTO[item.tipo],
            total: item.total,
          }))}
          corDaBarra="bg-emerald-500"
          textoSeVazia="Nenhuma entrada no mês."
        />
        <TabelaDeTotais
          titulo="Saídas por categoria"
          linhas={dados.saidasPorCategoria.map((item) => ({
            rotulo: ROTULOS_DE_CATEGORIA[item.categoria],
            total: item.total,
          }))}
          corDaBarra="bg-red-500"
          textoSeVazia="Nenhuma saída no mês."
        />
      </div>
    </div>
  );
}

type LinhaDeTotal = {
  rotulo: string;
  total: number;
};

type TabelaDeTotaisProps = {
  titulo: string;
  linhas: readonly LinhaDeTotal[];
  corDaBarra: string;
  textoSeVazia: string;
};

function TabelaDeTotais({
  titulo,
  linhas,
  corDaBarra,
  textoSeVazia,
}: TabelaDeTotaisProps) {
  // A API devolve todos os tipos e categorias, até os zerados: a tabela mostra
  // só os que tiveram movimento. toSorted devolve uma lista nova, do maior para
  // o menor: a lista que veio nas props é readonly e não pode ser ordenada no lugar.
  const ordenadas = linhas
    .filter((linha) => linha.total > 0)
    .toSorted((a, b) => b.total - a.total);
  const maior =
    ordenadas.length === 0
      ? 0
      : Math.max(...ordenadas.map((linha) => linha.total));

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm print:shadow-none">
      {ordenadas.length === 0 ? (
        <>
          <h4 className="text-sm font-semibold text-temple-azul">{titulo}</h4>
          <p className="mt-2 text-sm text-slate-500">{textoSeVazia}</p>
        </>
      ) : (
        <table className="w-full text-sm">
          {/* caption: o título da tabela, lido pelo leitor de tela junto com ela. */}
          <caption className="mb-2 text-left text-sm font-semibold text-temple-azul">
            {titulo}
          </caption>
          <tbody>
            {ordenadas.map((linha) => (
              <tr key={linha.rotulo}>
                <th scope="row" className="py-1 pr-2 text-left font-normal">
                  {linha.rotulo}
                </th>
                <td className="w-1/2 py-1">
                  {/* A barra é só visual: o número ao lado diz o mesmo. */}
                  <div aria-hidden="true" className="h-2 rounded bg-slate-100">
                    <div
                      className={`h-2 rounded ${corDaBarra} print:[print-color-adjust:exact]`}
                      style={{
                        width: `${maior === 0 ? 0 : (linha.total / maior) * 100}%`,
                      }}
                    />
                  </div>
                </td>
                <td className="py-1 pl-2 text-right tabular-nums">
                  {formatarReais(linha.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

function RelatorioConsolidado({ filtros }: { filtros: FiltrosDoRelatorio }) {
  const relatorio = useRelatorioConsolidado(filtros);

  if (relatorio.isPending) {
    return <Carregando />;
  }

  if (relatorio.isError) {
    return <Falha erro={relatorio.error} />;
  }

  const dados = relatorio.data;

  return (
    <div className="space-y-6">
      <h3 className="font-semibold text-slate-800">
        {dados.nomeDaMatriz} e filiais ·{" "}
        <span className="first-letter:uppercase">
          {nomeDoMesDoAno({ ano: dados.ano, mes: dados.mes })}
        </span>
      </h3>
      <TotaisDoMes
        saldoAnterior={dados.saldoAnterior}
        totalEntradas={dados.totalEntradas}
        totalSaidas={dados.totalSaidas}
        saldoFinal={dados.saldoFinal}
      />
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm print:shadow-none">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <caption className="sr-only">Resumo de cada igreja</caption>
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-2">
                Igreja
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Saldo anterior
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Entradas
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Saídas
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Saldo final
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {dados.igrejas.map((resumo) => (
              <tr key={resumo.igrejaId}>
                <th scope="row" className="px-4 py-2 text-left font-medium">
                  {resumo.nomeDaIgreja}
                  {resumo.ehMatriz && (
                    <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                      Matriz
                    </span>
                  )}
                </th>
                <td className="px-4 py-2 text-right tabular-nums">
                  {formatarReais(resumo.saldoAnterior)}
                </td>
                <td className="px-4 py-2 text-right text-emerald-700 tabular-nums">
                  + {formatarReais(resumo.totalEntradas)}
                </td>
                <td className="px-4 py-2 text-right text-red-700 tabular-nums">
                  − {formatarReais(resumo.totalSaidas)}
                </td>
                <td
                  className={`px-4 py-2 text-right font-semibold tabular-nums ${resumo.saldoFinal < 0 ? "text-red-700" : "text-slate-800"}`}
                >
                  {formatarReais(resumo.saldoFinal)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
