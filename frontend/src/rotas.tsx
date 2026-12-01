import { createBrowserRouter } from "react-router";
import { RotaComPermissao } from "./autenticacao/RotaComPermissao";
import { RotaProtegida } from "./autenticacao/RotaProtegida";
import { LayoutPrincipal } from "./components/LayoutPrincipal";
import { DetalheDoMembro } from "./paginas/DetalheDoMembro";
import { Financeiro } from "./paginas/Financeiro";
import { Igrejas } from "./paginas/Igrejas";
import { Inicio } from "./paginas/Inicio";
import { Login } from "./paginas/Login";
import { Membros } from "./paginas/Membros";
import { NaoEncontrada } from "./paginas/NaoEncontrada";
import { PaginaDeErro } from "./paginas/PaginaDeErro";
import { Registros } from "./paginas/Registros";

// O mapa do site. Criado uma vez só, fora dos componentes, e entregue ao <RouterProvider>.
export const roteador = createBrowserRouter([
  {
    // O login fica fora da RotaProtegida e do layout: é a única página aberta a todos.
    path: "/login",
    Component: Login,
    ErrorBoundary: PaginaDeErro,
  },
  {
    // A rota raiz é o porteiro: sem sessão, manda para o login.
    path: "/",
    Component: RotaProtegida,
    ErrorBoundary: PaginaDeErro,
    children: [
      {
        // Rota de layout (sem path): só desenha a moldura; as filhas aparecem no <Outlet /> dele.
        Component: LayoutPrincipal,
        children: [
          { index: true, Component: Inicio },
          // Cada grupo de páginas passa pelo porteiro da permissão (rota sem path, com element,
          // porque o componente recebe uma prop).
          {
            element: <RotaComPermissao permissao="Igrejas.Ver" />,
            children: [{ path: "igrejas", Component: Igrejas }],
          },
          {
            element: <RotaComPermissao permissao="Membros.Ver" />,
            children: [
              { path: "membros", Component: Membros },
              { path: "membros/:id", Component: DetalheDoMembro },
            ],
          },
          {
            element: <RotaComPermissao permissao="Registros.Gerenciar" />,
            children: [{ path: "registros", Component: Registros }],
          },
          {
            element: <RotaComPermissao permissao="Financeiro.Lancar" />,
            children: [{ path: "financeiro", Component: Financeiro }],
          },
          { path: "*", Component: NaoEncontrada },
        ],
      },
    ],
  },
]);
