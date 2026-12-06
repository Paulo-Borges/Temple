import { useState } from "react";
import type { FieldError } from "react-hook-form";
import { mensagemDoErro } from "../api/erros";
import { useMembros } from "../api/membros";
import type { Guid } from "../api/tipos/comum";
import { useValorAtrasado } from "../hooks/useValorAtrasado";

const ATRASO_DA_BUSCA_EM_MS = 400;
const MINIMO_DE_LETRAS = 2;
const MAXIMO_DE_RESULTADOS = 8;

type MembroEscolhido = {
  id: Guid;
  nome: string;
};

type BuscaDeMembroProps = {
  // Liga o rótulo ao campo e ao erro (o name do campo no formulário).
  id: string;
  rotulo: string;
  // O id escolhido ("" = nenhum) e a função que muda a escolha: vêm do Controller.
  valor: string;
  aoEscolher: (membroId: string) => void;
  // Só os membros desta igreja (o dízimo); null busca em todas (a oferta).
  igrejaId: Guid | null;
  erro: FieldError | undefined;
};

// Um campo que busca o membro pelo nome enquanto a pessoa digita.
export function BuscaDeMembro({
  id,
  rotulo,
  valor,
  aoEscolher,
  igrejaId,
  erro,
}: BuscaDeMembroProps) {
  const [texto, setTexto] = useState("");
  // O nome fica aqui: o formulário guarda só o id.
  const [escolhido, setEscolhido] = useState<MembroEscolhido | null>(null);
  const termo = useValorAtrasado(texto.trim(), ATRASO_DA_BUSCA_EM_MS);

  function escolher(membro: MembroEscolhido) {
    setEscolhido(membro);
    setTexto("");
    aoEscolher(membro.id);
  }

  function trocar() {
    setEscolhido(null);
    aoEscolher("");
  }

  // Só mostra a escolha se ela ainda for o valor do formulário.
  if (escolhido !== null && escolhido.id === valor) {
    return (
      <div>
        <p className="block text-sm font-medium">{rotulo}</p>
        <div className="mt-1 flex items-center gap-3 rounded-md border border-slate-300 bg-slate-50 px-3 py-2 text-sm">
          <span className="font-medium">{escolhido.nome}</span>
          <button
            type="button"
            onClick={trocar}
            className="text-xs font-medium text-temple-azul underline hover:no-underline"
          >
            Trocar
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {rotulo}
      </label>
      <input
        id={id}
        type="search"
        value={texto}
        onChange={(evento) => setTexto(evento.target.value)}
        placeholder="Digite parte do nome"
        aria-invalid={erro !== undefined}
        aria-describedby={erro === undefined ? undefined : `${id}-erro`}
        className="mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-temple-azul focus:ring-1 focus:ring-temple-azul focus:outline-none aria-invalid:border-red-500"
      />
      {/* O filho só existe com 2 letras ou mais: sem isso, a busca vazia traria todos. */}
      {termo.length >= MINIMO_DE_LETRAS && (
        <ResultadosDaBusca
          termo={termo}
          igrejaId={igrejaId}
          aoEscolher={escolher}
        />
      )}
      {erro !== undefined && erro.message !== undefined && (
        <p id={`${id}-erro`} className="mt-1 text-sm text-red-700">
          {erro.message}
        </p>
      )}
    </div>
  );
}

type ResultadosDaBuscaProps = {
  termo: string;
  igrejaId: Guid | null;
  aoEscolher: (membro: MembroEscolhido) => void;
};

function ResultadosDaBusca({
  termo,
  igrejaId,
  aoEscolher,
}: ResultadosDaBuscaProps) {
  // A mesma consulta da lista de Membros: só os ativos (a API recusa contribuição
  // de membro desativado) e, no dízimo, só os da igreja.
  const consulta = useMembros({
    nome: termo,
    igrejaId,
    cargo: null,
    ativo: true,
    pagina: 1,
  });

  if (consulta.isPending) {
    return <p className="mt-1 text-xs text-slate-500">Buscando…</p>;
  }

  if (consulta.isError) {
    return (
      <p className="mt-1 text-xs text-red-700">
        {mensagemDoErro(consulta.error)}
      </p>
    );
  }

  const membros = consulta.data.itens.slice(0, MAXIMO_DE_RESULTADOS);

  if (membros.length === 0) {
    return (
      <p className="mt-1 text-xs text-slate-500">
        Nenhum membro ativo encontrado.
      </p>
    );
  }

  return (
    <ul className="mt-1 divide-y divide-slate-100 rounded-md border border-slate-200 bg-white text-sm shadow-sm">
      {membros.map((membro) => (
        <li key={membro.id}>
          <button
            type="button"
            onClick={() => aoEscolher({ id: membro.id, nome: membro.nome })}
            className="block w-full px-3 py-2 text-left hover:bg-slate-50"
          >
            {membro.nome}
            <span className="ml-2 text-xs text-slate-500">
              Matrícula {membro.matricula}
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}
