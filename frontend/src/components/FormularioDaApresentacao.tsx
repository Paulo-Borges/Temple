import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import {
  CHAVE_DAS_APRESENTACOES,
  esquemaDaApresentacao,
} from "../api/apresentacoes";
import type {
  ApresentacaoValidada,
  CamposDaApresentacao,
} from "../api/apresentacoes";
import type { ApresentacaoResponse } from "../api/tipos/registros";
import { mostrarErroDaApi } from "../formularios/errosDaApi";
import { CampoDeSelecao, CampoDeTexto } from "./CamposDoFormulario";
import type { OpcaoDeSelecao } from "./CamposDoFormulario";

const CAMPOS_DA_APRESENTACAO = [
  "igrejaId",
  "nomeDaCrianca",
  "dataNascimentoDaCrianca",
  "nomeDoPai",
  "nomeDaMae",
  "dataApresentacao",
  "oficiante",
] as const satisfies readonly Path<CamposDaApresentacao>[];

type CampoDaApresentacao = (typeof CAMPOS_DA_APRESENTACAO)[number];

function ehCampoDaApresentacao(chave: string): chave is CampoDaApresentacao {
  const campos: readonly string[] = CAMPOS_DA_APRESENTACAO;

  return campos.includes(chave);
}

// A mesma união discriminada do formulário do membro: só o cadastro escolhe a igreja.
type Modo =
  | { tipo: "cadastro"; opcoesDeIgreja: readonly OpcaoDeSelecao[] }
  | { tipo: "edicao" };

type FormularioDaApresentacaoProps = {
  modo: Modo;
  valoresIniciais: CamposDaApresentacao;
  salvar: (dados: ApresentacaoValidada) => Promise<ApresentacaoResponse>;
};

export function FormularioDaApresentacao({
  modo,
  valoresIniciais,
  salvar,
}: FormularioDaApresentacaoProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      resolver: zodResolver(esquemaDaApresentacao),
      defaultValues: valoresIniciais,
    });

  function erroDo(campo: CampoDaApresentacao) {
    return getFieldState(campo, formState).error;
  }

  const gravacao = useMutation({
    mutationFn: salvar,
    onSuccess: () => {
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DAS_APRESENTACOES,
      });
      void navegar("/registros");
    },
    onError: (erro) =>
      mostrarErroDaApi(erro, setError, ehCampoDaApresentacao, null),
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

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-temple-azul">
          A criança
        </legend>
        <div className="sm:col-span-2">
          <CampoDeTexto
            rotulo="Nome da criança"
            registro={register("nomeDaCrianca")}
            erro={erroDo("nomeDaCrianca")}
          />
        </div>
        <CampoDeTexto
          rotulo="Data de nascimento"
          type="date"
          registro={register("dataNascimentoDaCrianca")}
          erro={erroDo("dataNascimentoDaCrianca")}
        />
        {modo.tipo === "cadastro" && (
          <CampoDeSelecao
            rotulo="Igreja"
            opcoes={modo.opcoesDeIgreja}
            textoDaOpcaoVazia="Selecione"
            registro={register("igrejaId")}
            erro={erroDo("igrejaId")}
          />
        )}
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-temple-azul">
          Os pais
        </legend>
        <p className="-mt-2 text-sm text-slate-500 sm:col-span-2">
          Informe pelo menos um dos dois.
        </p>
        <CampoDeTexto
          rotulo="Nome do pai"
          registro={register("nomeDoPai")}
          erro={erroDo("nomeDoPai")}
        />
        <CampoDeTexto
          rotulo="Nome da mãe"
          registro={register("nomeDaMae")}
          erro={erroDo("nomeDaMae")}
        />
      </fieldset>

      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-temple-azul">
          A apresentação
        </legend>
        <CampoDeTexto
          rotulo="Data da apresentação"
          type="date"
          registro={register("dataApresentacao")}
          erro={erroDo("dataApresentacao")}
        />
        <CampoDeTexto
          rotulo="Oficiante"
          registro={register("oficiante")}
          erro={erroDo("oficiante")}
        />
      </fieldset>

      <div className="flex items-center justify-end gap-3">
        <Link
          to="/registros"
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
