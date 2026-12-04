import { Link, useSearchParams } from "react-router";
import { useAniversariantes } from "../api/aniversariantes";
import type { FiltrosDosAniversariantes } from "../api/aniversariantes";
import { mensagemDoErro } from "../api/erros";
import {
  ehGuid,
  hojeNoCalendario,
  nomeDoDia,
  nomeDoMes,
} from "../api/formatos";
import type { DiaDoCalendario } from "../api/formatos";
import type { AniversarianteResponse } from "../api/tipos/aniversariantes";
import { ROTULOS_DE_GRUPO } from "../api/tipos/enums";
import { usePode } from "../autenticacao/permissoes";
import { FiltroDeIgreja } from "../components/Filtros";

// A virada do ano: depois de dezembro vem janeiro, e antes de janeiro, dezembro.
function mesAnterior(mes: number): number {
  return mes === 1 ? 12 : mes - 1;
}

function mesSeguinte(mes: number): number {
  return mes === 12 ? 1 : mes + 1;
}

// Sem ?mes= (ou com um mês que não existe), vale o mês atual.
function filtrosDaUrl(
  parametros: URLSearchParams,
  mesAtual: number,
): FiltrosDosAniversariantes {
  const mes = Number(parametros.get("mes"));
  const igrejaId = parametros.get("igrejaId");

  return {
    mes: Number.isInteger(mes) && mes >= 1 && mes <= 12 ? mes : mesAtual,
    igrejaId: igrejaId !== null && ehGuid(igrejaId) ? igrejaId : null,
  };
}

// Os aniversariantes de um dia, na ordem em que a API mandou (por dia e nome).
type DiaComAniversariantes = {
  dia: number;
  pessoas: readonly AniversarianteResponse[];
};

// Agrupa a lista por dia. O Map guarda a ordem de inserção, então os dias
// continuam em ordem, sem precisar ordenar de novo.
function agruparPorDia(
  lista: readonly AniversarianteResponse[],
): DiaComAniversariantes[] {
  const porDia = new Map<number, AniversarianteResponse[]>();

  for (const pessoa of lista) {
    const doDia = porDia.get(pessoa.dia);

    if (doDia === undefined) {
      porDia.set(pessoa.dia, [pessoa]);
    } else {
      doDia.push(pessoa);
    }
  }

  return [...porDia].map(([dia, pessoas]) => ({ dia, pessoas }));
}

type Momento = "passou" | "hoje" | "vem";

// Em que ponto do ano está este aniversário, comparado com hoje.
function momentoDoAniversario(
  mes: number,
  dia: number,
  hoje: DiaDoCalendario,
): Momento {
  if (mes === hoje.mes && dia === hoje.dia) {
    return "hoje";
  }

  return mes < hoje.mes || (mes === hoje.mes && dia < hoje.dia)
    ? "passou"
    : "vem";
}

function textoDaIdade(idade: number, momento: Momento): string {
  const anos = idade === 1 ? "1 ano" : `${idade} anos`;

  if (momento === "passou") {
    return `fez ${anos}`;
  }

  return momento === "hoje" ? `faz ${anos} hoje` : `faz ${anos}`;
}

const classeDaSeta =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 first-letter:uppercase hover:bg-slate-100";

export function Aniversariantes() {
  const [parametros, setParametros] = useSearchParams();
  const pode = usePode();

  const hoje = hojeNoCalendario();
  const filtros = filtrosDaUrl(parametros, hoje.mes);
  const consulta = useAniversariantes(filtros);

  function irParaMes(mes: number) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);
      novos.set("mes", String(mes));

      return novos;
    });
  }

  function mudarIgreja(igrejaId: string) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);

      if (igrejaId === "") {
        novos.delete("igrejaId");
      } else {
        novos.set("igrejaId", igrejaId);
      }

      return novos;
    });
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">
          Aniversariantes
        </h2>
        {consulta.isFetching && (
          <span className="text-xs text-slate-500">Atualizando…</span>
        )}
      </div>
      {/* A API calcula a idade com o ano atual: por isso os meses são os deste ano. */}
      <p className="mt-2 text-sm text-slate-600">
        Os membros ativos que fazem aniversário em cada mês de {hoje.ano}.
      </p>

      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <nav aria-label="Meses" className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => irParaMes(mesAnterior(filtros.mes))}
            className={classeDaSeta}
          >
            ‹ {nomeDoMes(mesAnterior(filtros.mes))}
          </button>
          {/* aria-live: o leitor de tela anuncia o mês novo depois do clique na seta. */}
          <p
            aria-live="polite"
            className="min-w-36 text-center font-semibold text-temple-dourado first-letter:uppercase"
          >
            {nomeDoMes(filtros.mes)} de {hoje.ano}
          </p>
          <button
            type="button"
            onClick={() => irParaMes(mesSeguinte(filtros.mes))}
            className={classeDaSeta}
          >
            {nomeDoMes(mesSeguinte(filtros.mes))} ›
          </button>
          {filtros.mes !== hoje.mes && (
            <button
              type="button"
              onClick={() => irParaMes(hoje.mes)}
              className="text-sm font-medium text-temple-azul underline hover:no-underline"
            >
              Mês atual
            </button>
          )}
        </nav>
        {pode("Igrejas.Ver") && (
          <div className="w-full sm:w-64">
            <FiltroDeIgreja
              valor={filtros.igrejaId === null ? "" : filtros.igrejaId}
              aoMudar={mudarIgreja}
            />
          </div>
        )}
      </div>

      <div className="mt-6">
        <ConteudoDosAniversariantes
          consulta={consulta}
          mes={filtros.mes}
          hoje={hoje}
          podeAbrirFicha={pode("Membros.Ver")}
        />
      </div>
    </section>
  );
}

type ConteudoDosAniversariantesProps = {
  consulta: ReturnType<typeof useAniversariantes>;
  mes: number;
  hoje: DiaDoCalendario;
  podeAbrirFicha: boolean;
};

function ConteudoDosAniversariantes({
  consulta,
  mes,
  hoje,
  podeAbrirFicha,
}: ConteudoDosAniversariantesProps) {
  if (consulta.isPending) {
    return (
      <p className="text-sm text-slate-500">Carregando aniversariantes…</p>
    );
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

  if (consulta.data.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Ninguém faz aniversário em {nomeDoMes(mes)}.
      </p>
    );
  }

  return (
    <ol className="space-y-4">
      {agruparPorDia(consulta.data).map(({ dia, pessoas }) => (
        <DiaDoMes
          key={dia}
          data={{ ano: hoje.ano, mes, dia }}
          momento={momentoDoAniversario(mes, dia, hoje)}
          pessoas={pessoas}
          podeAbrirFicha={podeAbrirFicha}
        />
      ))}
    </ol>
  );
}

type DiaDoMesProps = {
  data: DiaDoCalendario;
  momento: Momento;
  pessoas: readonly AniversarianteResponse[];
  podeAbrirFicha: boolean;
};

const classeDoDia: Record<Momento, string> = {
  passou: "border-slate-200 bg-white opacity-60",
  hoje: "border-temple-dourado bg-amber-50 ring-1 ring-temple-dourado",
  vem: "border-slate-200 bg-white",
};

function DiaDoMes({ data, momento, pessoas, podeAbrirFicha }: DiaDoMesProps) {
  return (
    <li className={`rounded-lg border p-4 shadow-sm ${classeDoDia[momento]}`}>
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-temple-azul first-letter:uppercase">
          {nomeDoDia(data)}
        </h3>
        {momento === "hoje" && (
          <span className="rounded-full bg-temple-dourado px-2 py-0.5 text-xs font-medium text-white">
            Hoje
          </span>
        )}
      </div>
      <ul className="mt-2 space-y-1 text-sm">
        {pessoas.map((pessoa) => (
          <li key={pessoa.id} className="flex flex-wrap gap-x-2">
            {podeAbrirFicha ? (
              <Link
                to={`/membros/${pessoa.id}`}
                className="font-medium text-temple-azul hover:underline"
              >
                {pessoa.nome}
              </Link>
            ) : (
              <span className="font-medium">{pessoa.nome}</span>
            )}
            <span className="text-slate-600">
              {textoDaIdade(pessoa.idadeQueCompleta, momento)}
            </span>
            <span className="text-slate-500">
              · {pessoa.nomeDaIgreja}
              {pessoa.grupo === null
                ? ""
                : ` · ${ROTULOS_DE_GRUPO[pessoa.grupo]}`}
            </span>
          </li>
        ))}
      </ul>
    </li>
  );
}
