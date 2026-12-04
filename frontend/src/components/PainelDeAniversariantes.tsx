import { useId } from "react";
import { Link } from "react-router";
import { useAniversariantes } from "../api/aniversariantes";
import { mensagemDoErro } from "../api/erros";
import { diaEMes, hojeNoCalendario, nomeDoMes } from "../api/formatos";
import type { DiaDoCalendario } from "../api/formatos";

// Quantos nomes cabem no painel; o resto fica na página /aniversariantes.
const LIMITE_DO_PAINEL = 5;

// O quadro do Início: quem faz aniversário hoje e nos próximos dias deste mês.
export function PainelDeAniversariantes() {
  // useId: um id único e estável, para ligar a seção ao título (aria-labelledby)
  // sem inventar um texto fixo que poderia se repetir na página.
  const idDoTitulo = useId();
  const hoje = hojeNoCalendario();
  // A mesma chave que a página usa para o mês atual: abrir "Ver todos" é instantâneo.
  const consulta = useAniversariantes({ mes: hoje.mes, igrejaId: null });

  return (
    <section
      aria-labelledby={idDoTitulo}
      className="rounded-lg border border-amber-200 bg-amber-50 p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={idDoTitulo} className="font-semibold text-temple-azul">
          Aniversariantes de {nomeDoMes(hoje.mes)}
        </h2>
        <Link
          to="/aniversariantes"
          className="text-sm font-medium text-temple-azul underline hover:no-underline"
        >
          Ver todos →
        </Link>
      </div>
      <div className="mt-3 text-sm">
        <ConteudoDoPainel consulta={consulta} hoje={hoje} />
      </div>
    </section>
  );
}

type ConteudoDoPainelProps = {
  consulta: ReturnType<typeof useAniversariantes>;
  hoje: DiaDoCalendario;
};

function ConteudoDoPainel({ consulta, hoje }: ConteudoDoPainelProps) {
  if (consulta.isPending) {
    return <p className="text-slate-500">Carregando…</p>;
  }

  if (consulta.isError) {
    return <p className="text-red-700">{mensagemDoErro(consulta.error)}</p>;
  }

  // Estado derivado: de hoje até o fim do mês. A lista já vem em ordem de dia.
  const proximos = consulta.data.filter((pessoa) => pessoa.dia >= hoje.dia);
  const visiveis = proximos.slice(0, LIMITE_DO_PAINEL);
  const restantes = proximos.length - visiveis.length;

  if (visiveis.length === 0) {
    return (
      <p className="text-slate-600">Ninguém mais faz aniversário neste mês.</p>
    );
  }

  return (
    <>
      <ul className="space-y-1">
        {visiveis.map((pessoa) => (
          <li key={pessoa.id} className="flex flex-wrap items-center gap-x-2">
            {pessoa.dia === hoje.dia ? (
              <span className="rounded-full bg-temple-dourado px-2 py-0.5 text-xs font-medium text-white">
                Hoje
              </span>
            ) : (
              <span className="text-slate-500 tabular-nums">
                {diaEMes(pessoa.dia, hoje.mes)}
              </span>
            )}
            <span className="font-medium">{pessoa.nome}</span>
            <span className="text-slate-600">
              {pessoa.idadeQueCompleta === 1
                ? "1 ano"
                : `${pessoa.idadeQueCompleta} anos`}
            </span>
          </li>
        ))}
      </ul>
      {restantes > 0 && (
        <p className="mt-2 text-slate-600">
          E mais {restantes} até o fim do mês.
        </p>
      )}
    </>
  );
}
