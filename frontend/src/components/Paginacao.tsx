type PaginacaoProps = {
  pagina: number;
  totalPaginas: number;
  totalItens: number;
  // O nome do que está sendo contado: "membro"/"membros", "lançamento"/"lançamentos".
  nomeNoSingular: string;
  nomeNoPlural: string;
  bloqueada: boolean;
  irParaPagina: (pagina: number) => void;
};

const classeDoBotaoDePagina =
  "rounded-md border border-slate-300 bg-white px-3 py-1.5 font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50";

export function Paginacao({
  pagina,
  totalPaginas,
  totalItens,
  nomeNoSingular,
  nomeNoPlural,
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
        {totalItens} {totalItens === 1 ? nomeNoSingular : nomeNoPlural} · Página{" "}
        {pagina} de {totalPaginas}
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
