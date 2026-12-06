import { formatarReais } from "../api/formatos";

type TotaisDoMesProps = {
  saldoAnterior: number;
  totalEntradas: number;
  totalSaidas: number;
  saldoFinal: number;
};

// Os quatro números de um mês, no relatório e na prévia do fechamento.
// A conta é da API: saldo final = saldo anterior + entradas − saídas.
export function TotaisDoMes({
  saldoAnterior,
  totalEntradas,
  totalSaidas,
  saldoFinal,
}: TotaisDoMesProps) {
  return (
    <dl className="grid gap-3 sm:grid-cols-4">
      <Cartao
        rotulo="Saldo anterior"
        valor={formatarReais(saldoAnterior)}
        cor="text-slate-800"
        destaque={false}
      />
      <Cartao
        rotulo="Entradas"
        valor={`+ ${formatarReais(totalEntradas)}`}
        cor="text-emerald-700"
        destaque={false}
      />
      <Cartao
        rotulo="Saídas"
        valor={`− ${formatarReais(totalSaidas)}`}
        cor="text-red-700"
        destaque={false}
      />
      <Cartao
        rotulo="Saldo final"
        valor={formatarReais(saldoFinal)}
        // O saldo negativo em vermelho: o mês fechou devendo.
        cor={saldoFinal < 0 ? "text-red-700" : "text-temple-azul"}
        destaque={true}
      />
    </dl>
  );
}

type CartaoProps = {
  rotulo: string;
  valor: string;
  // A classe da cor do valor, e se o cartão tem a borda de destaque.
  cor: string;
  destaque: boolean;
};

function Cartao({ rotulo, valor, cor, destaque }: CartaoProps) {
  return (
    <div
      className={`rounded-lg border bg-white p-4 shadow-sm print:shadow-none ${destaque ? "border-temple-azul" : "border-slate-200"}`}
    >
      <dt className="text-xs font-medium text-slate-500 uppercase">{rotulo}</dt>
      <dd className={`mt-1 text-lg font-semibold tabular-nums ${cor}`}>
        {valor}
      </dd>
    </div>
  );
}
