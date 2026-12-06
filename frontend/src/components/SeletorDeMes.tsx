import {
  compararMeses,
  mesAnteriorA,
  mesSeguinteA,
  nomeDoMes,
  nomeDoMesDoAno,
} from "../api/formatos";
import type { MesDoAno } from "../api/formatos";

const classeDaSeta =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 first-letter:uppercase hover:bg-slate-100 disabled:opacity-40";

type SeletorDeMesProps = {
  // O nome da região para o leitor de tela: "Mês do relatório", "Mês a fechar".
  rotulo: string;
  valor: MesDoAno;
  aoMudar: (mes: MesDoAno) => void;
  // O último mês que pode ser escolhido (o atual, ou o último que já terminou).
  maximo: MesDoAno;
};

// As setas dos aniversariantes, agora com o ano: dezembro de 2026 → janeiro de 2027.
export function SeletorDeMes({
  rotulo,
  valor,
  aoMudar,
  maximo,
}: SeletorDeMesProps) {
  const anterior = mesAnteriorA(valor);
  const seguinte = mesSeguinteA(valor);

  return (
    <nav aria-label={rotulo} className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => aoMudar(anterior)}
        className={classeDaSeta}
      >
        ‹ {nomeDoMes(anterior.mes)}
      </button>
      <p
        aria-live="polite"
        className="min-w-44 text-center font-semibold text-temple-dourado first-letter:uppercase"
      >
        {nomeDoMesDoAno(valor)}
      </p>
      <button
        type="button"
        disabled={compararMeses(seguinte, maximo) > 0}
        onClick={() => aoMudar(seguinte)}
        className={classeDaSeta}
      >
        {nomeDoMes(seguinte.mes)} ›
      </button>
    </nav>
  );
}
