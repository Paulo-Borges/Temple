import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { errosDosCampos, mensagemDoErro } from "../api/erros";
import { CHAVE_DOS_MEMBROS, esquemaDoMembro } from "../api/membros";
import type { CamposDoMembro, MembroValidado } from "../api/membros";
import type { Guid } from "../api/tipos/comum";
import {
  GRUPOS_DE_MEMBRO,
  ROTULOS_DE_CARGO,
  ROTULOS_DE_GRUPO,
  TIPOS_DE_CARGO,
} from "../api/tipos/enums";
import type { MembroResponse } from "../api/tipos/membros";
import { CamposDoEndereco } from "./CamposDoEndereco";
import { CampoDeSelecao, CampoDeTexto } from "./CamposDoFormulario";
import type { OpcaoDeSelecao } from "./CamposDoFormulario";

const CAMPOS_DO_MEMBRO = [
  "nome",
  "dataNascimento",
  "igrejaId",
  "cargoAtual",
  "grupo",
  "endereco.logradouro",
  "endereco.numero",
  "endereco.complemento",
  "endereco.bairro",
  "endereco.cidade",
  "endereco.uf",
  "endereco.cep",
] as const satisfies readonly Path<CamposDoMembro>[];

type CampoDoMembro = (typeof CAMPOS_DO_MEMBRO)[number];

function ehCampoDoMembro(chave: string): chave is CampoDoMembro {
  const campos: readonly string[] = CAMPOS_DO_MEMBRO;

  return campos.includes(chave);
}

const OPCOES_DE_CARGO = TIPOS_DE_CARGO.map((cargo) => ({
  valor: cargo,
  rotulo: ROTULOS_DE_CARGO[cargo],
}));

const OPCOES_DE_GRUPO = GRUPOS_DE_MEMBRO.map((grupo) => ({
  valor: grupo,
  rotulo: ROTULOS_DE_GRUPO[grupo],
}));

// União discriminada: o cadastro precisa das igrejas para o <select>; a edição, não.
// O TypeScript só deixa ler opcoesDeIgreja depois de conferir que o modo é "cadastro".
type Modo =
  | { tipo: "cadastro"; opcoesDeIgreja: readonly OpcaoDeSelecao[] }
  | { tipo: "edicao"; membroId: Guid };

type FormularioDoMembroProps = {
  modo: Modo;
  valoresIniciais: CamposDoMembro;
  salvar: (dados: MembroValidado) => Promise<MembroResponse>;
};

export function FormularioDoMembro({
  modo,
  valoresIniciais,
  salvar,
}: FormularioDoMembroProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      resolver: zodResolver(esquemaDoMembro),
      defaultValues: valoresIniciais,
    });

  function erroDo(campo: CampoDoMembro) {
    return getFieldState(campo, formState).error;
  }

  function mostrarErroDaApi(erro: Error) {
    const erros = errosDosCampos(erro);

    if (erros === null) {
      // 404 (igreja fora do alcance), 422 (igreja inativa), 403, API fora...
      setError("root", { type: "servidor", message: mensagemDoErro(erro) });
      return;
    }

    const semCampo: string[] = [];
    let primeiro = true;

    for (const [chave, mensagens] of erros) {
      if (ehCampoDoMembro(chave)) {
        setError(
          chave,
          { type: "servidor", message: mensagens.join(" ") },
          { shouldFocus: primeiro },
        );
        primeiro = false;
      } else {
        semCampo.push(...mensagens);
      }
    }

    if (semCampo.length > 0) {
      setError("root", { type: "servidor", message: semCampo.join(" ") });
    }
  }

  const gravacao = useMutation({
    mutationFn: salvar,
    // O onSuccess recebe a resposta da API: o membro gravado, com o id.
    onSuccess: (membro) => {
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_MEMBROS,
      });
      void navegar(`/membros/${membro.id}`);
    },
    onError: mostrarErroDaApi,
  });

  function enviar(dados: MembroValidado) {
    gravacao.mutate(dados);
  }

  const erroGeral = formState.errors.root;

  return (
    <form
      noValidate
      onSubmit={handleSubmit(enviar)}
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
          Dados do membro
        </legend>
        <div className="sm:col-span-2">
          <CampoDeTexto
            rotulo="Nome"
            autoComplete="name"
            registro={register("nome")}
            erro={erroDo("nome")}
          />
        </div>
        <CampoDeTexto
          rotulo="Data de nascimento"
          type="date"
          registro={register("dataNascimento")}
          erro={erroDo("dataNascimento")}
          readOnly={modo.tipo === "edicao"}
        />
        <CampoDeSelecao
          rotulo="Grupo"
          opcoes={OPCOES_DE_GRUPO}
          textoDaOpcaoVazia="Sem grupo"
          registro={register("grupo")}
          erro={erroDo("grupo")}
        />
        {/* Na edição, a igreja e o cargo nem aparecem: o valor deles continua nos
            defaultValues, e o PUT não os envia. */}
        {modo.tipo === "cadastro" && (
          <>
            <CampoDeSelecao
              rotulo="Igreja"
              opcoes={modo.opcoesDeIgreja}
              textoDaOpcaoVazia="Selecione"
              registro={register("igrejaId")}
              erro={erroDo("igrejaId")}
            />
            <CampoDeSelecao
              rotulo="Cargo"
              opcoes={OPCOES_DE_CARGO}
              textoDaOpcaoVazia="Selecione"
              registro={register("cargoAtual")}
              erro={erroDo("cargoAtual")}
            />
          </>
        )}
      </fieldset>

      <CamposDoEndereco
        registrar={(campo) => register(`endereco.${campo}`)}
        erroDo={(campo) => erroDo(`endereco.${campo}`)}
      />

      <div className="flex items-center justify-end gap-3">
        <Link
          to={modo.tipo === "edicao" ? `/membros/${modo.membroId}` : "/membros"}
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
