import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import type { Path } from "react-hook-form";
import { Link, useNavigate } from "react-router";
import {
  BATISMO_EM_BRANCO,
  camposDoBatismo,
  corrigirBatismo,
  criarEsquemaDoBatismo,
  registrarBatismo,
} from "../api/batismos";
import type { BatismoValidado, CamposDoBatismo } from "../api/batismos";
import { CHAVE_DOS_MEMBROS } from "../api/membros";
import type { MembroResponse } from "../api/tipos/membros";
import type { BatismoResponse } from "../api/tipos/registros";
import { mostrarErroDaApi } from "../formularios/errosDaApi";
import { CampoDeTexto } from "./CamposDoFormulario";

const CAMPOS_DO_BATISMO = [
  "dataBatismo",
  "oficiante",
  "local",
] as const satisfies readonly Path<CamposDoBatismo>[];

type CampoDoBatismo = (typeof CAMPOS_DO_BATISMO)[number];

function ehCampoDoBatismo(chave: string): chave is CampoDoBatismo {
  const campos: readonly string[] = CAMPOS_DO_BATISMO;

  return campos.includes(chave);
}

type FormularioDoBatismoProps = {
  membro: MembroResponse;
  // null: o membro ainda não tem batismo, e o formulário registra (POST);
  // com um batismo, o formulário corrige (PUT).
  batismo: BatismoResponse | null;
};

export function FormularioDoBatismo({
  membro,
  batismo,
}: FormularioDoBatismoProps) {
  const clienteDeConsultas = useQueryClient();
  const navegar = useNavigate();

  const { register, handleSubmit, setError, getFieldState, formState } =
    useForm({
      // Recriado a cada render, o que é barato: o React Hook Form usa sempre o mais recente.
      resolver: zodResolver(criarEsquemaDoBatismo(membro.dataNascimento)),
      defaultValues:
        batismo === null ? BATISMO_EM_BRANCO : camposDoBatismo(batismo),
    });

  function erroDo(campo: CampoDoBatismo) {
    return getFieldState(campo, formState).error;
  }

  const gravacao = useMutation({
    mutationFn: (dados: BatismoValidado) =>
      batismo === null
        ? registrarBatismo(membro.id, dados)
        : corrigirBatismo(membro.id, dados),
    onSuccess: () => {
      // O batismo mora em ["membros", id, "batismo"].
      void clienteDeConsultas.invalidateQueries({
        queryKey: CHAVE_DOS_MEMBROS,
      });
      void navegar(`/membros/${membro.id}`);
    },
    // 409 (já tem batismo) e 422 (membro desativado, certificado emitido) vão para o topo.
    onError: (erro) => mostrarErroDaApi(erro, setError, ehCampoDoBatismo, null),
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
        <CampoDeTexto
          rotulo="Data do batismo"
          type="date"
          registro={register("dataBatismo")}
          erro={erroDo("dataBatismo")}
        />
        <CampoDeTexto
          rotulo="Oficiante"
          registro={register("oficiante")}
          erro={erroDo("oficiante")}
        />
        <div className="sm:col-span-2">
          <CampoDeTexto
            rotulo="Local (opcional)"
            placeholder="Ex.: Rio Tietê, batistério da Matriz"
            registro={register("local")}
            erro={erroDo("local")}
          />
        </div>
      </div>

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
