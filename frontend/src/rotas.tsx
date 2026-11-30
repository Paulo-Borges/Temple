import { createBrowserRouter } from "react-router";
import { LayoutPrincipal } from "./components/LayoutPrincipal";
import { DetalheDoMembro } from "./paginas/DetalheDoMembro";
import { Financeiro } from "./paginas/Financeiro";
import { Igrejas } from "./paginas/Igrejas";
import { Inicio } from "./paginas/Inicio";
import { Membros } from "./paginas/Membros";
import { NaoEncontrada } from "./paginas/NaoEncontrada";
import { PaginaDeErro } from "./paginas/PaginaDeErro";
import { Registros } from "./paginas/Registros";

// O mapa do site. Criado uma vez só, fora dos componentes, e entregue ao <RouterProvider>.
export const roteador = createBrowserRouter([
  {
    // A rota raiz desenha o layout; as filhas aparecem no <Outlet /> dele.
    path: "/",
    Component: LayoutPrincipal,
    ErrorBoundary: PaginaDeErro,
    children: [
      { index: true, Component: Inicio },
      { path: "igrejas", Component: Igrejas },
      { path: "membros", Component: Membros },
      { path: "membros/:id", Component: DetalheDoMembro },
      { path: "registros", Component: Registros },
      { path: "financeiro", Component: Financeiro },
      { path: "*", Component: NaoEncontrada },
    ],
  },
]);
