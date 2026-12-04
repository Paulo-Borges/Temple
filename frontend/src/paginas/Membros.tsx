import { Link, useSearchParams } from "react-router";
import { mensagemDoErro } from "../api/erros";
import { ehGuid } from "../api/formatos";
import { useIgrejas } from "../api/igrejas";
import { useMembros } from "../api/membros";
import type { FiltrosDosMembros } from "../api/membros";
import {
  ROTULOS_DE_CARGO,
  ROTULOS_DE_GRUPO,
  TIPOS_DE_CARGO,
} from "../api/tipos/enums";
import type { TipoCargo } from "../api/tipos/enums";
import type { MembroResponse } from "../api/tipos/membros";
import { usePode } from "../autenticacao/permissoes";
import type { OpcaoDeSelecao } from "../components/CamposDoFormulario";
import { useValorAtrasado } from "../hooks/useValorAtrasado";

const ATRASO_DA_BUSCA_EM_MS = 400;

const classeDoFiltro =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-temple-azul focus:ring-1 focus:ring-temple-azul focus:outline-none";

const OPCOES_DE_CARGO = TIPOS_DE_CARGO.map((cargo) => ({
  valor: cargo,
  rotulo: ROTULOS_DE_CARGO[cargo],
}));

const OPCOES_DE_SITUACAO = [
  { valor: "true", rotulo: "Ativos" },
  { valor: "false", rotulo: "Inativos" },
];

// Type guard: o texto da URL é um dos cargos?
function ehTipoDeCargo(texto: string): texto is TipoCargo {
  const cargos: readonly string[] = TIPOS_DE_CARGO;

  return cargos.includes(texto);
}

// A URL é a fonte da verdade: os filtros são lidos dela a cada render, e o que
// não fizer sentido (cargo inventado, página "abc") é ignorado, sem ir para a API.
function filtrosDaUrl(parametros: URLSearchParams): FiltrosDosMembros {
  const nome = parametros.get("nome");
  const igrejaId = parametros.get("igrejaId");
  const cargo = parametros.get("cargo");
  const ativo = parametros.get("ativo");
  const pagina = Number(parametros.get("pagina"));

  return {
    nome: nome === null || nome.trim() === "" ? null : nome.trim(),
    igrejaId: igrejaId !== null && ehGuid(igrejaId) ? igrejaId : null,
    cargo: cargo !== null && ehTipoDeCargo(cargo) ? cargo : null,
    ativo: ativo === "true" ? true : ativo === "false" ? false : null,
    pagina: Number.isInteger(pagina) && pagina >= 1 ? pagina : 1,
  };
}

type Filtro = "nome" | "igrejaId" | "cargo" | "ativo";

export function Membros() {
  const [parametros, setParametros] = useSearchParams();
  const pode = usePode();

  const filtros = filtrosDaUrl(parametros);
  // O campo mostra o texto na hora, mas a busca só sai quando a digitação para.
  const nomeAtrasado = useValorAtrasado(filtros.nome, ATRASO_DA_BUSCA_EM_MS);
  const consulta = useMembros({ ...filtros, nome: nomeAtrasado });

  const textoDaBusca = parametros.get("nome");

  function mudarFiltro(filtro: Filtro, valor: string) {
    setParametros(
      (atuais) => {
        const novos = new URLSearchParams(atuais);

        if (valor === "") {
          novos.delete(filtro);
        } else {
          novos.set(filtro, valor);
        }

        // Filtro novo, resultado novo: volta para a primeira página.
        novos.delete("pagina");

        return novos;
      },
      // Cada tecla troca a entrada do histórico em vez de criar outra: o "voltar"
      // do navegador não precisa desfazer letra por letra.
      { replace: filtro === "nome" },
    );
  }

  function irParaPagina(pagina: number) {
    setParametros((atuais) => {
      const novos = new URLSearchParams(atuais);
      novos.set("pagina", String(pagina));

      return novos;
    });
  }

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="text-lg font-semibold text-temple-azul">Membros</h2>
        <div className="flex items-center gap-3">
          {consulta.isFetching && (
            <span className="text-xs text-slate-500">Atualizando…</span>
          )}
          {pode("Membros.Gerenciar") && (
            <Link
              to="/membros/novo"
              className="rounded-md bg-temple-azul px-3 py-1.5 text-sm font-medium text-white hover:bg-temple-azul/90"
            >
              Novo membro
            </Link>
          )}
        </div>
      </div>

      {/* role="search": o leitor de tela anuncia esta região como a busca da página. */}
      <div
        role="search"
        className="mt-4 grid gap-4 rounded-lg border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-4"
      >
        <label className="block text-sm font-medium sm:col-span-4 lg:col-span-1">
          Nome
          <input
            type="search"
            maxLength={150}
            value={textoDaBusca === null ? "" : textoDaBusca}
            onChange={(evento) => mudarFiltro("nome", evento.target.value)}
            placeholder="Parte do nome"
            className={classeDoFiltro}
          />
        </label>
        {pode("Igrejas.Ver") && (
          <FiltroDeIgreja
            valor={filtros.igrejaId === null ? "" : filtros.igrejaId}
            aoMudar={(valor) => mudarFiltro("igrejaId", valor)}
          />
        )}
        <FiltroDeSelecao
          rotulo="Cargo"
          valor={filtros.cargo === null ? "" : filtros.cargo}
          opcoes={OPCOES_DE_CARGO}
          textoDaOpcaoVazia="Todos os cargos"
          aoMudar={(valor) => mudarFiltro("cargo", valor)}
        />
        <FiltroDeSelecao
          rotulo="Situação"
          valor={filtros.ativo === null ? "" : String(filtros.ativo)}
          opcoes={OPCOES_DE_SITUACAO}
          textoDaOpcaoVazia="Ativos e inativos"
          aoMudar={(valor) => mudarFiltro("ativo", valor)}
        />
      </div>

      <div className="mt-6">
        <ConteudoDosMembros consulta={consulta} irParaPagina={irParaPagina} />
      </div>
    </section>
  );
}

type FiltroDeSelecaoProps = {
  rotulo: string;
  valor: string;
  opcoes: readonly OpcaoDeSelecao[];
  textoDaOpcaoVazia: string;
  aoMudar: (valor: string) => void;
};

// Um <select> controlado: o valor vem da URL, e a troca volta para a URL.
function FiltroDeSelecao({
  rotulo,
  valor,
  opcoes,
  textoDaOpcaoVazia,
  aoMudar,
}: FiltroDeSelecaoProps) {
  return (
    <label className="block text-sm font-medium">
      {rotulo}
      <select
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        className={classeDoFiltro}
      >
        <option value="">{textoDaOpcaoVazia}</option>
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}

type FiltroDeIgrejaProps = {
  valor: string;
  aoMudar: (valor: string) => void;
};

// Só aparece para quem pode ver as igrejas: o useIgrejas fica neste filho para
// a lista dos Líderes não pedir GET /api/igrejas (que daria 403).
function FiltroDeIgreja({ valor, aoMudar }: FiltroDeIgrejaProps) {
  const igrejas = useIgrejas();

  const opcoes = igrejas.isSuccess
    ? igrejas.data.map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }))
    : [];

  return (
    <FiltroDeSelecao
      rotulo="Igreja"
      valor={valor}
      opcoes={opcoes}
      textoDaOpcaoVazia="Todas as igrejas"
      aoMudar={aoMudar}
    />
  );
}

type ConteudoDosMembrosProps = {
  consulta: ReturnType<typeof useMembros>;
  irParaPagina: (pagina: number) => void;
};

function ConteudoDosMembros({
  consulta,
  irParaPagina,
}: ConteudoDosMembrosProps) {
  if (consulta.isPending) {
    return <p className="text-sm text-slate-500">Carregando membros…</p>;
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

  const { itens, pagina, totalItens, totalPaginas } = consulta.data;

  if (totalItens === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Nenhum membro encontrado com esses filtros.
      </p>
    );
  }

  // Uma URL antiga ou digitada (?pagina=9) pode passar do fim da lista.
  if (itens.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        <p>
          A página {pagina} não existe: a lista tem {totalPaginas}{" "}
          {totalPaginas === 1 ? "página" : "páginas"}.
        </p>
        <button
          type="button"
          onClick={() => irParaPagina(1)}
          className="mt-3 font-medium text-temple-azul underline hover:no-underline"
        >
          Ir para a primeira página
        </button>
      </div>
    );
  }

  return (
    // Enquanto a página nova chega, a anterior fica na tela, apagada.
    <div className={consulta.isPlaceholderData ? "opacity-60" : undefined}>
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs font-semibold text-slate-500 uppercase">
            <tr>
              <th scope="col" className="px-4 py-2">
                Matrícula
              </th>
              <th scope="col" className="px-4 py-2">
                Nome
              </th>
              <th scope="col" className="px-4 py-2">
                Cargo
              </th>
              <th scope="col" className="px-4 py-2">
                Grupo
              </th>
              <th scope="col" className="px-4 py-2">
                Situação
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {itens.map((membro) => (
              <LinhaDoMembro key={membro.id} membro={membro} />
            ))}
          </tbody>
        </table>
      </div>
      <Paginacao
        pagina={pagina}
        totalPaginas={totalPaginas}
        totalItens={totalItens}
        // Sem isso, dois cliques rápidos em "Próxima" pulariam uma página ainda não vista.
        bloqueada={consulta.isPlaceholderData}
        irParaPagina={irParaPagina}
      />
    </div>
  );
}

function LinhaDoMembro({ membro }: { membro: MembroResponse }) {
  return (
    <tr>
      <td className="px-4 py-2 text-slate-500 tabular-nums">
        {membro.matricula}
      </td>
      <td className="px-4 py-2">
        <Link
          to={`/membros/${membro.id}`}
          className="font-medium text-temple-azul hover:underline"
        >
          {membro.nome}
        </Link>
      </td>
      <td className="px-4 py-2">{ROTULOS_DE_CARGO[membro.cargoAtual]}</td>
      <td className="px-4 py-2">
        {membro.grupo === null ? "—" : ROTULOS_DE_GRUPO[membro.grupo]}
      </td>
      <td className="px-4 py-2">
        {membro.ativo ? (
          <span className="text-slate-600">Ativo</span>
        ) : (
          <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
            Inativo
          </span>
        )}
      </td>
    </tr>
  );
}

type PaginacaoProps = {
  pagina: number;
  totalPaginas: number;
  totalItens: number;
  bloqueada: boolean;
  irParaPagina: (pagina: number) => void;
};

const classeDoBotaoDePagina =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50";

function Paginacao({
  pagina,
  totalPaginas,
  totalItens,
  bloqueada,
  irParaPagina,
}: PaginacaoProps) {
  return (
    // nav + aria-label: o leitor de tela lista esta região como "Paginação".
    <nav
      aria-label="Paginação"
      className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm"
    >
      <p className="text-slate-600">
        {totalItens} {totalItens === 1 ? "membro" : "membros"} · Página {pagina}{" "}
        de {totalPaginas}
      </p>
      <div className="flex gap-2">
        <button
          type="button"
          disabled={bloqueada || pagina <= 1}
          onClick={() => irParaPagina(pagina - 1)}
          className={classeDoBotaoDePagina}
        >
          Anterior
        </button>
        <button
          type="button"
          disabled={bloqueada || pagina >= totalPaginas}
          onClick={() => irParaPagina(pagina + 1)}
          className={classeDoBotaoDePagina}
        >
          Próxima
        </button>
      </div>
    </nav>
  );
}
