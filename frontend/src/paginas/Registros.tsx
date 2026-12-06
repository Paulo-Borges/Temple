import { useId, useState } from "react";
import { Link, useSearchParams } from "react-router";
import {
  CHAVE_DAS_APRESENTACOES,
  useApresentacoes,
} from "../api/apresentacoes";
import { emitirCertificadoDeApresentacao } from "../api/certificados";
import { mensagemDoErro } from "../api/erros";
import { ehGuid, formatarData } from "../api/formatos";
import type { ApresentacaoResponse } from "../api/tipos/registros";
import { usePode } from "../autenticacao/permissoes";
import {
  Certificado,
  SegundaViaDoCertificado,
} from "../components/Certificado";
import { classeDoFiltro, FiltroDeIgreja } from "../components/Filtros";

export function Registros() {
  const [parametros, setParametros] = useSearchParams();
  const pode = usePode();

  const parametroDaIgreja = parametros.get("igrejaId");
  const igrejaId =
    parametroDaIgreja !== null && ehGuid(parametroDaIgreja)
      ? parametroDaIgreja
      : null;
  const consulta = useApresentacoes(igrejaId);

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
      <div>
        <h2 className="text-lg font-semibold text-temple-azul">Registros</h2>
        <p className="mt-2 text-sm text-slate-600">
          Os batismos e as apresentações de crianças. O batismo é registrado na
          ficha de cada membro, em{" "}
          <Link
            to="/membros"
            className="font-medium text-temple-azul underline hover:no-underline"
          >
            Membros
          </Link>
          .
        </p>
      </div>

      {pode("Certificados.Emitir") && <BuscaDaSegundaVia />}

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-semibold text-temple-azul">
            Apresentações de crianças
          </h3>
          <div className="flex items-center gap-3">
            {consulta.isFetching && (
              <span className="text-xs text-slate-500">Atualizando…</span>
            )}
            <Link
              to="/registros/apresentacoes/nova"
              className="rounded-md bg-temple-azul px-3 py-1.5 text-sm font-medium text-white hover:bg-temple-azul/90"
            >
              Nova apresentação
            </Link>
          </div>
        </div>
        {pode("Igrejas.Ver") && (
          <div className="mt-3 sm:w-64">
            <FiltroDeIgreja
              valor={igrejaId === null ? "" : igrejaId}
              aoMudar={mudarIgreja}
            />
          </div>
        )}
        <div className="mt-4">
          <ConteudoDasApresentacoes
            consulta={consulta}
            podeEmitir={pode("Certificados.Emitir")}
          />
        </div>
      </section>
    </section>
  );
}

// "12" → 12. Vazio, "abc", "0" ou "1,5" → null: não é um número de certificado.
function numeroDoCertificado(texto: string): number | null {
  const limpo = texto.trim();

  if (!/^\d{1,9}$/.test(limpo)) {
    return null;
  }

  const numero = Number(limpo);

  return numero >= 1 ? numero : null;
}

// Para quem só tem o número impresso: um certificado antigo, um pedido por telefone.
function BuscaDaSegundaVia() {
  const idDoCampo = useId();
  const [texto, setTexto] = useState("");
  const numero = numeroDoCertificado(texto);

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <h3 className="font-semibold text-temple-azul">2ª via de certificado</h3>
      <div className="mt-3 flex flex-wrap items-end gap-4">
        <div className="w-40">
          <label htmlFor={idDoCampo} className="block text-sm font-medium">
            Número do certificado
          </label>
          <input
            id={idDoCampo}
            type="text"
            inputMode="numeric"
            value={texto}
            onChange={(evento) => setTexto(evento.target.value)}
            placeholder="Ex.: 12"
            className={classeDoFiltro}
          />
        </div>
        {/* key: outro número é outro componente, sem o erro do número anterior. */}
        {numero !== null && (
          <SegundaViaDoCertificado key={numero} numero={numero} />
        )}
      </div>
    </section>
  );
}

type ConteudoDasApresentacoesProps = {
  consulta: ReturnType<typeof useApresentacoes>;
  podeEmitir: boolean;
};

function ConteudoDasApresentacoes({
  consulta,
  podeEmitir,
}: ConteudoDasApresentacoesProps) {
  if (consulta.isPending) {
    return <p className="text-sm text-slate-500">Carregando apresentações…</p>;
  }

  if (consulta.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(consulta.error)}</p>
        <button
          type="button"
          onClick={() => void consulta.refetch()}
          className="mt-3 rounded-md bg-red-700 px-3 py-1.5 font-medium text-white hover:bg-red-800"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  if (consulta.data.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Nenhuma apresentação registrada.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
      <table className="min-w-full divide-y divide-slate-200 text-sm">
        <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
          <tr>
            <th scope="col" className="px-4 py-2">
              Data
            </th>
            <th scope="col" className="px-4 py-2">
              Criança
            </th>
            <th scope="col" className="px-4 py-2">
              Pais
            </th>
            <th scope="col" className="px-4 py-2">
              Oficiante
            </th>
            {podeEmitir && (
              <th scope="col" className="px-4 py-2">
                Certificado
              </th>
            )}
            <th scope="col" className="px-4 py-2">
              <span className="sr-only">Ações</span>
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {consulta.data.map((apresentacao) => (
            <LinhaDaApresentacao
              key={apresentacao.id}
              apresentacao={apresentacao}
              podeEmitir={podeEmitir}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// "Pai: João · Mãe: Maria", só com quem foi informado.
function textoDosPais(apresentacao: ApresentacaoResponse): string {
  const pais: string[] = [];

  if (apresentacao.nomeDoPai !== null) {
    pais.push(`Pai: ${apresentacao.nomeDoPai}`);
  }

  if (apresentacao.nomeDaMae !== null) {
    pais.push(`Mãe: ${apresentacao.nomeDaMae}`);
  }

  return pais.join(" · ");
}

type LinhaDaApresentacaoProps = {
  apresentacao: ApresentacaoResponse;
  podeEmitir: boolean;
};

function LinhaDaApresentacao({
  apresentacao,
  podeEmitir,
}: LinhaDaApresentacaoProps) {
  return (
    <tr>
      <td className="px-4 py-2 whitespace-nowrap tabular-nums">
        {formatarData(apresentacao.dataApresentacao)}
      </td>
      <td className="px-4 py-2">
        <span className="font-medium">{apresentacao.nomeDaCrianca}</span>
        <span className="block text-xs text-slate-500">
          Nasceu em {formatarData(apresentacao.dataNascimentoDaCrianca)}
        </span>
      </td>
      <td className="px-4 py-2 text-slate-600">{textoDosPais(apresentacao)}</td>
      <td className="px-4 py-2 text-slate-600">{apresentacao.oficiante}</td>
      {podeEmitir && (
        <td className="px-4 py-2">
          <Certificado
            numero={apresentacao.numeroDoCertificado}
            emitir={() => emitirCertificadoDeApresentacao(apresentacao.id)}
            chaveDoRegistro={CHAVE_DAS_APRESENTACOES}
          />
        </td>
      )}
      <td className="px-4 py-2 text-right">
        {/* Com o certificado emitido, a API recusa a correção (422). */}
        {apresentacao.numeroDoCertificado === null && (
          <Link
            to={`/registros/apresentacoes/${apresentacao.id}/editar`}
            className="rounded-md border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
          >
            Corrigir
          </Link>
        )}
      </td>
    </tr>
  );
}
