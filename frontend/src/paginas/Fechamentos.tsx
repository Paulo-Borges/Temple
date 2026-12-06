import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link, useSearchParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import {
  esquemaDaReabertura,
  fecharMes,
  mesParaFechar,
  reabrirMes,
  ultimoFechamentoAtivo,
  useFechamentos,
} from "../api/fechamentos";
import {
  compararMeses,
  ehGuid,
  formatarDataEHora,
  formatarReais,
  mesAnteriorA,
  mesAtual,
  nomeDoMesDoAno,
} from "../api/formatos";
import type { MesDoAno } from "../api/formatos";
import { useIgrejas } from "../api/igrejas";
import { CHAVE_DOS_LANCAMENTOS } from "../api/lancamentos";
import { useRelatorioMensal } from "../api/relatoriosFinanceiros";
import type { Guid } from "../api/tipos/comum";
import type { FechamentoResponse } from "../api/tipos/financeiro";
import { usePode } from "../autenticacao/permissoes";
import { CampoDeAreaDeTexto } from "../components/CamposDoFormulario";
import { FiltroDeSelecao } from "../components/Filtros";
import { SeletorDeMes } from "../components/SeletorDeMes";
import { TotaisDoMes } from "../components/TotaisDoMes";
import { mostrarErroDaApi } from "../formularios/errosDaApi";

const classeDoBotaoPrincipal =
  "rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90 disabled:opacity-60";

const classeDoBotaoSecundario =
  "rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100";

export function Fechamentos() {
  const [parametros, setParametros] = useSearchParams();
  const igrejas = useIgrejas();

  const parametroDaIgreja = parametros.get("igrejaId");
  const igrejaId =
    parametroDaIgreja !== null && ehGuid(parametroDaIgreja)
      ? parametroDaIgreja
      : null;

  const opcoesDeIgreja = igrejas.isSuccess
    ? igrejas.data.map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }))
    : [];

  function mudarIgreja(valor: string) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);

      if (valor === "") {
        novos.delete("igrejaId");
      } else {
        novos.set("igrejaId", valor);
      }

      return novos;
    });
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">
          Fechamento do mês
        </h2>
        <Link
          to="/financeiro"
          className="text-sm font-medium text-temple-azul underline hover:no-underline"
        >
          ← Lançamentos
        </Link>
      </div>
      <p className="text-sm text-slate-600">
        Fechar o mês grava os totais daquele mês e trava os lançamentos dele:
        depois, ninguém lança nem estorna naquele mês, a não ser que o Pastor o
        reabra, com motivo. Os meses fecham em ordem, e só depois que terminam.
      </p>
      <div className="sm:w-64">
        <FiltroDeSelecao
          rotulo="Igreja"
          valor={igrejaId === null ? "" : igrejaId}
          opcoes={opcoesDeIgreja}
          textoDaOpcaoVazia="Selecione"
          aoMudar={mudarIgreja}
        />
      </div>
      {igrejaId === null ? (
        <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          Escolha a igreja.
        </p>
      ) : (
        // key: outra igreja é outro painel, sem o estado (aviso, confirmação) da anterior.
        <PainelDosFechamentos key={igrejaId} igrejaId={igrejaId} />
      )}
    </section>
  );
}

function PainelDosFechamentos({ igrejaId }: { igrejaId: Guid }) {
  const fechamentos = useFechamentos(igrejaId);
  const pode = usePode();
  // O aviso da última ação fica aqui: o formulário que a fez é recriado depois.
  const [aviso, setAviso] = useState<string | null>(null);

  if (fechamentos.isPending) {
    return <p className="text-sm text-slate-500">Carregando os fechamentos…</p>;
  }

  if (fechamentos.isError) {
    return (
      <p className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        {mensagemDoErro(fechamentos.error)}
      </p>
    );
  }

  const ultimoMesTerminado = mesAnteriorA(mesAtual());
  const proposto = mesParaFechar(fechamentos.data, ultimoMesTerminado);
  const ativo = ultimoFechamentoAtivo(fechamentos.data);
  // O mês seguinte ao último fechado já é o atual: não há o que fechar.
  const tudoFechado = compararMeses(proposto, ultimoMesTerminado) > 0;

  return (
    <div className="space-y-6">
      {aviso !== null && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800 first-letter:uppercase"
        >
          {aviso}
        </p>
      )}

      {/* Pastor e Tesoureiro fecham (Financeiro.FecharMes). A key recria o
          formulário depois de cada fechamento ou reabertura: a lista muda de
          tamanho (um fechamento novo) ou o mês proposto muda (uma reabertura). */}
      {pode("Financeiro.FecharMes") &&
        (tudoFechado ? (
          <p className="rounded-lg border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            Todos os meses que já terminaram estão fechados.
          </p>
        ) : (
          <FecharMes
            key={`${proposto.ano}-${proposto.mes}-${fechamentos.data.length}`}
            igrejaId={igrejaId}
            proposto={proposto}
            maximo={ultimoMesTerminado}
            aoConcluir={setAviso}
          />
        ))}

      <Historico
        igrejaId={igrejaId}
        fechamentos={fechamentos.data}
        ativo={ativo}
        podeReabrir={pode("Financeiro.ReabrirMes")}
        aoConcluir={setAviso}
      />
    </div>
  );
}

type FecharMesProps = {
  igrejaId: Guid;
  proposto: MesDoAno;
  maximo: MesDoAno;
  aoConcluir: (aviso: string) => void;
};

function FecharMes({ igrejaId, proposto, maximo, aoConcluir }: FecharMesProps) {
  const clienteDeConsultas = useQueryClient();
  const [mes, setMes] = useState(proposto);
  // Os dois passos: escolher o mês e, depois, confirmar vendo os totais.
  const [confirmando, setConfirmando] = useState(false);

  const fechamento = useMutation({
    mutationFn: () => fecharMes({ igrejaId, ano: mes.ano, mes: mes.mes }),
    onSuccess: (fechado) => {
      aoConcluir(
        `${nomeDoMesDoAno({ ano: fechado.ano, mes: fechado.mes })} fechado.`,
      );

      return clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_LANCAMENTOS,
      });
    },
  });

  function escolherMes(novoMes: MesDoAno) {
    setMes(novoMes);
    setConfirmando(false);
    fechamento.reset();
  }

  return (
    <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="font-semibold text-temple-azul">Fechar um mês</h3>
      <SeletorDeMes
        rotulo="Mês a fechar"
        valor={mes}
        aoMudar={escolherMes}
        maximo={maximo}
      />
      {confirmando ? (
        <ConfirmacaoDoFechamento
          igrejaId={igrejaId}
          mes={mes}
          enviando={fechamento.isPending}
          aoConfirmar={() => fechamento.mutate()}
          aoCancelar={() => {
            setConfirmando(false);
            fechamento.reset();
          }}
        />
      ) : (
        <button
          type="button"
          onClick={() => setConfirmando(true)}
          className={classeDoBotaoPrincipal}
        >
          Fechar {nomeDoMesDoAno(mes)}
        </button>
      )}
      {/* Fora de ordem ou mês sem lançamento: a mensagem da API diz o motivo. */}
      {fechamento.isError && (
        <p role="alert" className="text-sm text-red-700">
          {mensagemDoErro(fechamento.error)}
        </p>
      )}
    </section>
  );
}

type ConfirmacaoDoFechamentoProps = {
  igrejaId: Guid;
  mes: MesDoAno;
  enviando: boolean;
  aoConfirmar: () => void;
  aoCancelar: () => void;
};

// O segundo passo: os totais que vão ficar gravados, lidos do relatório do mês.
function ConfirmacaoDoFechamento({
  igrejaId,
  mes,
  enviando,
  aoConfirmar,
  aoCancelar,
}: ConfirmacaoDoFechamentoProps) {
  return (
    <div className="space-y-4 rounded-md border border-amber-200 bg-amber-50 p-4">
      <p className="text-sm font-medium text-amber-900">
        Confirmar o fechamento de {nomeDoMesDoAno(mes)}? Estes são os totais que
        vão ficar gravados, e os lançamentos do mês ficam travados.
      </p>
      <PreviaDosTotais igrejaId={igrejaId} mes={mes} />
      <div className="flex gap-2">
        <button
          type="button"
          disabled={enviando}
          onClick={aoConfirmar}
          className={classeDoBotaoPrincipal}
        >
          {enviando ? "Fechando…" : "Confirmar o fechamento"}
        </button>
        <button
          type="button"
          onClick={aoCancelar}
          className={classeDoBotaoSecundario}
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}

function PreviaDosTotais({ igrejaId, mes }: { igrejaId: Guid; mes: MesDoAno }) {
  const previa = useRelatorioMensal({ igrejaId, ano: mes.ano, mes: mes.mes });

  if (previa.isPending) {
    return <p className="text-sm text-slate-500">Calculando os totais…</p>;
  }

  if (previa.isError) {
    return (
      <p className="text-sm text-red-700">{mensagemDoErro(previa.error)}</p>
    );
  }

  return (
    <TotaisDoMes
      saldoAnterior={previa.data.saldoAnterior}
      totalEntradas={previa.data.totalEntradas}
      totalSaidas={previa.data.totalSaidas}
      saldoFinal={previa.data.saldoFinal}
    />
  );
}

type HistoricoProps = {
  igrejaId: Guid;
  fechamentos: readonly FechamentoResponse[];
  ativo: FechamentoResponse | null;
  podeReabrir: boolean;
  aoConcluir: (aviso: string) => void;
};

function Historico({
  igrejaId,
  fechamentos,
  ativo,
  podeReabrir,
  aoConcluir,
}: HistoricoProps) {
  const [reabrindo, setReabrindo] = useState(false);

  if (fechamentos.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Nenhum mês fechado nesta igreja.
      </p>
    );
  }

  return (
    <section className="space-y-4">
      <h3 className="font-semibold text-temple-azul">Histórico</h3>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-2">
                Mês
              </th>
              <th scope="col" className="px-4 py-2 text-right">
                Saldo final
              </th>
              <th scope="col" className="px-4 py-2">
                Fechado por
              </th>
              <th scope="col" className="px-4 py-2">
                Situação
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {fechamentos.map((fechamento) => (
              <tr key={fechamento.id}>
                <td className="px-4 py-2 font-medium whitespace-nowrap first-letter:uppercase">
                  {nomeDoMesDoAno({ ano: fechamento.ano, mes: fechamento.mes })}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {formatarReais(fechamento.saldoFinal)}
                </td>
                <td className="px-4 py-2 text-slate-600">
                  {fechamento.fechadoPorNome} em{" "}
                  {formatarDataEHora(fechamento.fechadoEm)}
                </td>
                <td className="px-4 py-2">
                  <SituacaoDoFechamento fechamento={fechamento} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Só o último fechamento que vale pode ser reaberto, e só pelo Pastor. */}
      {ativo !== null &&
        podeReabrir &&
        (reabrindo ? (
          <FormularioDaReabertura
            igrejaId={igrejaId}
            fechamento={ativo}
            aoCancelar={() => setReabrindo(false)}
            aoConcluir={(aviso) => {
              setReabrindo(false);
              aoConcluir(aviso);
            }}
          />
        ) : (
          <button
            type="button"
            onClick={() => setReabrindo(true)}
            className="rounded-md border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Reabrir {nomeDoMesDoAno({ ano: ativo.ano, mes: ativo.mes })}
          </button>
        ))}
    </section>
  );
}

function SituacaoDoFechamento({
  fechamento,
}: {
  fechamento: FechamentoResponse;
}) {
  if (
    !fechamento.reaberto ||
    fechamento.reabertoPorNome === null ||
    fechamento.reabertoEm === null
  ) {
    return <span className="text-slate-700">Fechado</span>;
  }

  return (
    <span className="text-slate-600">
      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
        Reaberto
      </span>{" "}
      por {fechamento.reabertoPorNome} em{" "}
      {formatarDataEHora(fechamento.reabertoEm)}
      {fechamento.motivoDaReabertura !== null &&
        ` · ${fechamento.motivoDaReabertura}`}
    </span>
  );
}

type FormularioDaReaberturaProps = {
  igrejaId: Guid;
  fechamento: FechamentoResponse;
  aoCancelar: () => void;
  aoConcluir: (aviso: string) => void;
};

function FormularioDaReabertura({
  igrejaId,
  fechamento,
  aoCancelar,
  aoConcluir,
}: FormularioDaReaberturaProps) {
  const clienteDeConsultas = useQueryClient();
  const nomeDoMes = nomeDoMesDoAno({
    ano: fechamento.ano,
    mes: fechamento.mes,
  });

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      resolver: zodResolver(esquemaDaReabertura),
      defaultValues: { motivo: "" },
    });

  const reabertura = useMutation({
    mutationFn: (motivo: string) =>
      reabrirMes({
        igrejaId,
        ano: fechamento.ano,
        mes: fechamento.mes,
        motivo,
      }),
    onSuccess: () => {
      aoConcluir(`${nomeDoMes} reaberto.`);

      return clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_LANCAMENTOS,
      });
    },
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
      onSubmit={handleSubmit((dados) => reabertura.mutate(dados.motivo))}
      className="space-y-3 rounded-lg border border-amber-200 bg-white p-4 shadow-sm"
    >
      <h4 className="font-semibold text-amber-900 first-letter:uppercase">
        Reabrir {nomeDoMes}
      </h4>
      <p className="text-sm text-slate-600">
        A reabertura libera os lançamentos do mês e fica registrada no
        histórico, com o motivo.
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
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={reabertura.isPending}
          className={classeDoBotaoPrincipal}
        >
          {reabertura.isPending ? "Reabrindo…" : "Confirmar a reabertura"}
        </button>
        <button
          type="button"
          onClick={aoCancelar}
          className={classeDoBotaoSecundario}
        >
          Cancelar
        </button>
      </div>
    </form>
  );
}
