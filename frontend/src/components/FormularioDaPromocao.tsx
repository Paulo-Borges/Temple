import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useWatch } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import {
  CHAVE_DOS_MEMBROS,
  criarEsquemaDaPromocao,
  ehRebaixamento,
  PROMOCAO_EM_BRANCO,
  promoverCargo,
} from "../api/membros";
import type { CamposDaPromocao, PromocaoValidada } from "../api/membros";
import type { DataIso } from "../api/tipos/comum";
import { ROTULOS_DE_CARGO, TIPOS_DE_CARGO } from "../api/tipos/enums";
import type { MembroResponse } from "../api/tipos/membros";
import { mostrarErroDaApi } from "../formularios/errosDaApi";
import {
  CampoDeAreaDeTexto,
  CampoDeSelecao,
  CampoDeTexto,
} from "./CamposDoFormulario";

const CAMPOS_DA_PROMOCAO = [
  "novoCargo",
  "dataPromocao",
  "observacao",
] as const satisfies readonly Path<CamposDaPromocao>[];

type CampoDaPromocao = (typeof CAMPOS_DA_PROMOCAO)[number];

function ehCampoDaPromocao(chave: string): chave is CampoDaPromocao {
  const campos: readonly string[] = CAMPOS_DA_PROMOCAO;

  return campos.includes(chave);
}

// O estado que a ficha recebe ao voltar: ela mostra o aviso e destaca a mudança nova.
export type EstadoDaFichaDepoisDaPromocao = {
  cargoAlteradoPara: string;
};

type FormularioDaPromocaoProps = {
  membro: MembroResponse;
  ultimaMudanca: DataIso | null;
};

export function FormularioDaPromocao({
  membro,
  ultimaMudanca,
}: FormularioDaPromocaoProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    formState,
    control,
  } = useForm({
    resolver: zodResolver(criarEsquemaDaPromocao(membro, ultimaMudanca)),
    defaultValues: PROMOCAO_EM_BRANCO,
  });

  // useWatch: este componente desenha de novo quando o cargo escolhido muda,
  // para o aviso de rebaixamento aparecer na hora, antes de salvar.
  const novoCargo = useWatch({ control, name: "novoCargo" });
  // Guardado numa constante, o type guard continua estreitando o novoCargo
  // nos lugares que conferem a constante.
  const rebaixamento = ehRebaixamento(membro.cargoAtual, novoCargo);

  // O cargo atual não é uma escolha: só os outros aparecem no <select>.
  const opcoesDeCargo = TIPOS_DE_CARGO.filter(
    (cargo) => cargo !== membro.cargoAtual,
  ).map((cargo) => ({ valor: cargo, rotulo: ROTULOS_DE_CARGO[cargo] }));

  function erroDo(campo: CampoDaPromocao) {
    return getFieldState(campo, formState).error;
  }

  const gravacao = useMutation({
    mutationFn: (dados: PromocaoValidada) => promoverCargo(membro.id, dados),
    onSuccess: (membroAtualizado) => {
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_MEMBROS,
      });

      const estado: EstadoDaFichaDepoisDaPromocao = {
        cargoAlteradoPara: ROTULOS_DE_CARGO[membroAtualizado.cargoAtual],
      };

      // replace: o "voltar" do navegador não reabre o formulário já enviado.
      void navegar(`/membros/${membro.id}`, { replace: true, state: estado });
    },
    onError: (erro) =>
      mostrarErroDaApi(erro, setError, ehCampoDaPromocao, null),
  });

  const erroGeral = formState.errors.root;

  return (
    <form
      noValidate
      onSubmit={handleSubmit((dados) => gravacao.mutate(dados))}
      className="space-y-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm"
    >
      {erroGeral !== undefined && (
        <p
          role="alert"
          className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800"
        >
          {erroGeral.message}
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <CampoDeSelecao
          rotulo="Novo cargo"
          opcoes={opcoesDeCargo}
          textoDaOpcaoVazia="Selecione"
          registro={register("novoCargo")}
          erro={erroDo("novoCargo")}
        />
        <CampoDeTexto
          rotulo="Data da mudança"
          type="date"
          registro={register("dataPromocao")}
          erro={erroDo("dataPromocao")}
        />
      </div>

      {rebaixamento && (
        <p
          role="status"
          className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800"
        >
          Isto é um rebaixamento: de {ROTULOS_DE_CARGO[membro.cargoAtual]} para{" "}
          {ROTULOS_DE_CARGO[novoCargo]}. Informe o motivo na observação.
        </p>
      )}

      <CampoDeAreaDeTexto
        rotulo={
          rebaixamento ? "Observação (obrigatória)" : "Observação (opcional)"
        }
        rows={3}
        registro={register("observacao")}
        erro={erroDo("observacao")}
      />

      <div className="flex items-center justify-end gap-3">
        <Link
          to={`/membros/${membro.id}`}
          className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={gravacao.isPending}
          className="rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90 disabled:opacity-60"
        >
          {gravacao.isPending ? "Salvando…" : "Salvar"}
        </button>
      </div>
    </form>
  );
}
