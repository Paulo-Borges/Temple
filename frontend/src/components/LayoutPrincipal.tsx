import { NavLink, Outlet, useNavigation } from "react-router";
import type { NavLinkRenderProps } from "react-router";
import { useUsuarioLogado } from "../api/autenticacao";
import { mensagemDoErro } from "../api/erros";
import { usePode } from "../autenticacao/permissoes";
import type { Permissao } from "../autenticacao/permissoes";
import { Cabecalho } from "./Cabecalho";
import { MenuDoUsuario } from "./MenuDoUsuario";
import { Saudacao } from "./Saudacao";

type ItemDoMenu = {
  caminho: string;
  rotulo: string;
  // null: qualquer pessoa logada vê o item.
  permissao: Permissao | null;
};

const itensDoMenu: readonly ItemDoMenu[] = [
  { caminho: "/", rotulo: "Início", permissao: null },
  { caminho: "/igrejas", rotulo: "Igrejas", permissao: "Igrejas.Ver" },
  { caminho: "/membros", rotulo: "Membros", permissao: "Membros.Ver" },
  {
    caminho: "/aniversariantes",
    rotulo: "Aniversariantes",
    permissao: "Aniversariantes.Ver",
  },
  {
    caminho: "/registros",
    rotulo: "Registros",
    permissao: "Registros.Gerenciar",
  },
  {
    caminho: "/financeiro",
    rotulo: "Financeiro",
    permissao: "Financeiro.Lancar",
  },
];

// O NavLink chama esta função a cada renderização e diz se o link é o da página atual.
function classeDoLink({ isActive }: NavLinkRenderProps): string {
  const base =
    "block rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors";

  return isActive
    ? `${base} bg-temple-azul text-white`
    : `${base} text-slate-600 hover:bg-slate-100`;
}

// A moldura de todas as páginas: cabeçalho, menu e, no <Outlet />, a página da rota atual.
export function LayoutPrincipal() {
  const pode = usePode();
  // Cada perfil vê só o que pode usar.
  const itensVisiveis = itensDoMenu.filter(
    (item) => item.permissao === null || pode(item.permissao),
  );
  // "loading": o roteador está buscando o código da próxima página.
  const carregando = useNavigation().state === "loading";

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 print:bg-white">
      {/* Sem valor (aria-valuenow), a barra é "indeterminada": está carregando, sem porcentagem. */}
      {carregando && (
        <div
          role="progressbar"
          aria-label="Carregando a página"
          className="fixed inset-x-0 top-0 z-50 h-1 animate-pulse bg-temple-dourado print:hidden"
        />
      )}
      {/* print:hidden: na impressão, só o conteúdo da página. */}
      <div className="print:hidden">
        <Cabecalho titulo="Temple" subtitulo="Sistema de gestão de igrejas">
          <div className="flex items-end gap-6">
            <MenuDoUsuario />
            <Saudacao />
          </div>
        </Cabecalho>

        <nav
          aria-label="Menu principal"
          className="border-b border-slate-200 bg-white"
        >
          <ul className="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-6 py-2">
            {itensVisiveis.map((item) => (
              <li key={item.caminho}>
                {/* end: o "/" só fica ativo no início, e não em toda rota que começa com "/". */}
                <NavLink
                  to={item.caminho}
                  end={item.caminho === "/"}
                  className={classeDoLink}
                >
                  {item.rotulo}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <main
        aria-busy={carregando}
        className="mx-auto max-w-5xl px-6 py-10 print:max-w-none print:p-0"
      >
        <ConteudoDaPagina />
      </main>
    </div>
  );
}

// As páginas dependem dos perfis: só aparecem depois que o /me respondeu.
function ConteudoDaPagina() {
  const usuario = useUsuarioLogado();

  if (usuario.isPending) {
    return <p className="text-sm text-slate-500">Carregando o seu perfil…</p>;
  }

  if (usuario.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(usuario.error)}</p>
        <button
          type="button"
          onClick={() => void usuario.refetch()}
          className="mt-3 rounded-md bg-red-700 px-3 py-1.5 font-medium text-white hover:bg-red-800"
        >
          Tentar de novo
        </button>
      </div>
    );
  }

  return <Outlet />;
}
