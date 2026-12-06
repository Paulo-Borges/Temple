import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import { formatarReais, lerReais } from "../api/formatos";
import {
  CHAVE_DOS_LANCAMENTOS,
  esquemaDoLancamento,
  LANCAMENTO_EM_BRANCO,
  registrarLancamento,
} from "../api/lancamentos";
import type {
  CamposDoLancamento,
  LancamentoValidado,
} from "../api/lancamentos";
import {
  CATEGORIAS_DE_DESPESA,
  FORMAS_DE_PAGAMENTO,
  ROTULOS_DE_CATEGORIA,
  ROTULOS_DE_FORMA_DE_PAGAMENTO,
  ROTULOS_DE_TIPO_DE_LANCAMENTO,
  TIPOS_DE_LANCAMENTO,
} from "../api/tipos/enums";
import { mostrarErroDaApi } from "../formularios/errosDaApi";
import { BuscaDeMembro } from "./BuscaDeMembro";
import { CampoDeSelecao, CampoDeTexto } from "./CamposDoFormulario";
import type { OpcaoDeSelecao } from "./CamposDoFormulario";

// Os campos dos quatro tipos juntos: a API devolve a chave do erro 400 pelo nome.
const CAMPOS_DO_LANCAMENTO = [
  "tipo",
  "igrejaId",
  "data",
  "valor",
  "formaPagamento",
  "membroId",
  "observacao",
  "descricao",
  "categoria",
] as const satisfies readonly Path<CamposDoLancamento>[];

type CampoDoLancamento = (typeof CAMPOS_DO_LANCAMENTO)[number];

function ehCampoDoLancamento(chave: string): chave is CampoDoLancamento {
  const campos: readonly string[] = CAMPOS_DO_LANCAMENTO;

  return campos.includes(chave);
}

const OPCOES_DE_FORMA = FORMAS_DE_PAGAMENTO.map((forma) => ({
  valor: forma,
  rotulo: ROTULOS_DE_FORMA_DE_PAGAMENTO[forma],
}));

const OPCOES_DE_CATEGORIA = CATEGORIAS_DE_DESPESA.map((categoria) => ({
  valor: categoria,
  rotulo: ROTULOS_DE_CATEGORIA[categoria],
}));

type FormularioDoLancamentoProps = {
  opcoesDeIgreja: readonly OpcaoDeSelecao[];
};

export function FormularioDoLancamento({
  opcoesDeIgreja,
}: FormularioDoLancamentoProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  // Os genéricos explícitos: sem eles, o useForm deduziria o tipo pelo valor
  // inicial (um dízimo) e não aceitaria os campos da despesa e da outra entrada.
  const {
    register,
    handleSubmit,
    setError,
    getFieldState,
    formState,
    control,
  } = useForm<CamposDoLancamento, unknown, LancamentoValidado>({
    resolver: zodResolver(esquemaDoLancamento),
    defaultValues: LANCAMENTO_EM_BRANCO,
  });

  // O tipo decide os campos; a igreja limita a busca do membro do dízimo;
  // o valor digitado aparece formatado, para a pessoa conferir.
  const tipo = useWatch({ control, name: "tipo" });
  const igrejaId = useWatch({ control, name: "igrejaId" });
  const valorDigitado = useWatch({ control, name: "valor" });
  const valorLido = lerReais(valorDigitado);

  function erroDo(campo: CampoDoLancamento) {
    return getFieldState(campo, formState).error;
  }

  const gravacao = useMutation({
    mutationFn: registrarLancamento,
    onSuccess: (lancamento) => {
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_LANCAMENTOS,
      });
      // replace: o "voltar" não reabre o formulário já enviado.
      void navegar(`/financeiro/${lancamento.id}`, { replace: true });
    },
    onError: (erro) =>
      mostrarErroDaApi(erro, setError, ehCampoDoLancamento, null),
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

      {/* Botões de rádio: o mesmo register nos quatro, cada um com o seu value. */}
      <fieldset>
        <legend className="text-sm font-semibold text-temple-azul">Tipo</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TIPOS_DE_LANCAMENTO.map((opcao) => (
            <label
              key={opcao}
              className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-300 px-3 py-1.5 text-sm has-checked:border-temple-azul has-checked:bg-temple-azul/10"
            >
              <input
                type="radio"
                value={opcao}
                className="accent-temple-azul"
                {...register("tipo")}
              />
              {ROTULOS_DE_TIPO_DE_LANCAMENTO[opcao]}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-2">
        <CampoDeSelecao
          rotulo="Igreja"
          opcoes={opcoesDeIgreja}
          textoDaOpcaoVazia="Selecione"
          registro={register("igrejaId")}
          erro={erroDo("igrejaId")}
        />
        <CampoDeTexto
          rotulo="Data"
          type="date"
          registro={register("data")}
          erro={erroDo("data")}
        />
        <div>
          <CampoDeTexto
            rotulo="Valor (R$)"
            inputMode="decimal"
            placeholder="0,00"
            registro={register("valor")}
            erro={erroDo("valor")}
          />
          {valorLido !== null && (
            <p className="mt-1 text-xs text-slate-500">
              {formatarReais(valorLido)}
            </p>
          )}
        </div>
        <CampoDeSelecao
          rotulo="Forma de pagamento"
          opcoes={OPCOES_DE_FORMA}
          textoDaOpcaoVazia="Selecione"
          registro={register("formaPagamento")}
          erro={erroDo("formaPagamento")}
        />
      </div>

      {/* Os campos que mudam com o tipo. */}
      {(tipo === "Dizimo" || tipo === "Oferta") && (
        <div className="grid gap-4 sm:grid-cols-2">
          {/* Controller: a busca não é um <input> comum; ela recebe o valor e
              avisa a escolha, e o Controller liga as duas pontas ao formulário. */}
          <Controller
            control={control}
            name="membroId"
            render={({ field, fieldState }) =>
              tipo === "Dizimo" && igrejaId === "" ? (
                <p className="self-end text-sm text-slate-500">
                  Escolha a igreja antes do membro do dízimo.
                </p>
              ) : (
                <BuscaDeMembro
                  id={field.name}
                  rotulo={
                    tipo === "Dizimo"
                      ? "Membro"
                      : "Membro (opcional: sem membro, a oferta é anônima)"
                  }
                  valor={field.value}
                  aoEscolher={field.onChange}
                  // O dízimo é da igreja do membro; a oferta aceita qualquer igreja.
                  igrejaId={tipo === "Dizimo" ? igrejaId : null}
                  erro={fieldState.error}
                />
              )
            }
          />
          <CampoDeTexto
            rotulo="Observação (opcional)"
            registro={register("observacao")}
            erro={erroDo("observacao")}
          />
        </div>
      )}

      {(tipo === "OutraEntrada" || tipo === "Despesa") && (
        <div className="grid gap-4 sm:grid-cols-2">
          {tipo === "Despesa" && (
            <CampoDeSelecao
              rotulo="Categoria"
              opcoes={OPCOES_DE_CATEGORIA}
              textoDaOpcaoVazia="Selecione"
              registro={register("categoria")}
              erro={erroDo("categoria")}
            />
          )}
          <CampoDeTexto
            rotulo="Descrição"
            registro={register("descricao")}
            erro={erroDo("descricao")}
          />
        </div>
      )}

      <div className="flex items-center justify-end gap-3">
        <Link
          to="/financeiro"
          className="rounded-md px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={gravacao.isPending}
          className="rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90 disabled:opacity-60"
        >
          {gravacao.isPending ? "Salvando…" : "Lançar"}
        </button>
      </div>
    </form>
  );
}
