import { NavLink, Outlet } from "react-router";
import type { NavLinkRenderProps } from "react-router";
import { Cabecalho } from "./Cabecalho";
import { MenuDoUsuario } from "./MenuDoUsuario";
import { Saudacao } from "./Saudacao";

type ItemDoMenu = {
  caminho: string;
  rotulo: string;
};

const itensDoMenu: readonly ItemDoMenu[] = [
  { caminho: "/", rotulo: "Início" },
  { caminho: "/igrejas", rotulo: "Igrejas" },
  { caminho: "/membros", rotulo: "Membros" },
  { caminho: "/registros", rotulo: "Registros" },
  { caminho: "/financeiro", rotulo: "Financeiro" },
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
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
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
          {itensDoMenu.map((item) => (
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

      <main className="mx-auto max-w-5xl px-6 py-10">
        <Outlet />
      </main>
    </div>
  );
}
