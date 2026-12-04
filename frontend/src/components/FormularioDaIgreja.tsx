import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { errosDosCampos, mensagemDoErro, statusDoErro } from "../api/erros";
import { CHAVE_DAS_IGREJAS, esquemaDaIgreja } from "../api/igrejas";
import type { CamposDaIgreja, IgrejaValidada } from "../api/igrejas";
import type { IgrejaResponse } from "../api/tipos/igrejas";
import { CamposDoEndereco } from "./CamposDoEndereco";
import { CampoDeTexto } from "./CamposDoFormulario";

// Os caminhos dos campos, no formato que a API usa nas chaves do erro 400.
// O satisfies confere que cada um é um caminho de verdade dos CamposDaIgreja.
const CAMPOS_DA_IGREJA = [
  "nome",
  "cnpj",
  "telefone",
  "dataFundacao",
  "ativa",
  "endereco.logradouro",
  "endereco.numero",
  "endereco.complemento",
  "endereco.bairro",
  "endereco.cidade",
  "endereco.uf",
  "endereco.cep",
] as const satisfies readonly Path<CamposDaIgreja>[];

type CampoDaIgreja = (typeof CAMPOS_DA_IGREJA)[number];

// Type guard: a chave que veio da API é um campo deste formulário?
function ehCampoDaIgreja(chave: string): chave is CampoDaIgreja {
  const campos: readonly string[] = CAMPOS_DA_IGREJA;

  return campos.includes(chave);
}

type FormularioDaIgrejaProps = {
  // Na edição, o CNPJ e a data de fundação ficam só para leitura, e a situação muda pela lista.
  modo: "cadastro" | "edicao";
  valoresIniciais: CamposDaIgreja;
  salvar: (dados: IgrejaValidada) => Promise<IgrejaResponse>;
};

export function FormularioDaIgreja({
  modo,
  valoresIniciais,
  salvar,
}: FormularioDaIgrejaProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      resolver: zodResolver(esquemaDaIgreja),
      defaultValues: valoresIniciais,
    });

  // getFieldState lê o erro de qualquer caminho, inclusive "endereco.cep",
  // sem navegar por errors.endereco (que pode ser undefined).
  function erroDo(campo: CampoDaIgreja) {
    return getFieldState(campo, formState).error;
  }

  // Leva os erros da API para onde o usuário consegue corrigi-los.
  function mostrarErroDaApi(erro: Error) {
    const erros = errosDosCampos(erro);

    if (erros !== null) {
      const semCampo: string[] = [];
      let primeiro = true;

      for (const [chave, mensagens] of erros) {
        if (ehCampoDaIgreja(chave)) {
          // shouldFocus: o cursor vai para o primeiro campo com erro.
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

      return;
    }

    // 409: o único conflito do cadastro é o CNPJ repetido.
    if (statusDoErro(erro) === 409) {
      setError(
        "cnpj",
        { type: "servidor", message: mensagemDoErro(erro) },
        { shouldFocus: true },
      );
      return;
    }

    // O resto (regra de negócio, permissão, API fora) vai para o topo do formulário.
    setError("root", { type: "servidor", message: mensagemDoErro(erro) });
  }

  const gravacao = useMutation({
    mutationFn: salvar,
    onSuccess: () => {
      // A lista e as igrejas abertas ficam velhas: na próxima vez que aparecerem, buscam de novo.
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DAS_IGREJAS,
      });
      void navegar("/igrejas");
    },
    onError: mostrarErroDaApi,
  });

  // Só é chamada pelo handleSubmit quando o Zod aprovou os dados, já transformados.
  function enviar(dados: IgrejaValidada) {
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

      {/* fieldset + legend: o leitor de tela anuncia o grupo junto com cada campo. */}
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-2 text-sm font-semibold text-temple-azul">
          Dados da igreja
        </legend>
        <div className="sm:col-span-2">
          <CampoDeTexto
            rotulo="Nome"
            registro={register("nome")}
            erro={erroDo("nome")}
          />
        </div>
        <CampoDeTexto
          rotulo="CNPJ"
          registro={register("cnpj")}
          erro={erroDo("cnpj")}
          readOnly={modo === "edicao"}
        />
        <CampoDeTexto
          rotulo="Telefone"
          type="tel"
          autoComplete="tel"
          registro={register("telefone")}
          erro={erroDo("telefone")}
        />
        <CampoDeTexto
          rotulo="Data de fundação"
          type="date"
          registro={register("dataFundacao")}
          erro={erroDo("dataFundacao")}
          readOnly={modo === "edicao"}
        />
        {modo === "cadastro" && (
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium">
            <input
              type="checkbox"
              className="size-4 accent-temple-azul"
              {...register("ativa")}
            />
            Já começa ativa
          </label>
        )}
      </fieldset>

      <CamposDoEndereco
        registrar={(campo) => register(`endereco.${campo}`)}
        erroDo={(campo) => erroDo(`endereco.${campo}`)}
      />

      <div className="flex items-center justify-end gap-3">
        <Link
          to="/igrejas"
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
