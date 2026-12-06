import { createBrowserRouter } from "react-router";
import { RotaComPermissao } from "./autenticacao/RotaComPermissao";
import { RotaProtegida } from "./autenticacao/RotaProtegida";
import { LayoutPrincipal } from "./components/LayoutPrincipal";
import { Aniversariantes } from "./paginas/Aniversariantes";
import { BatismoDoMembro } from "./paginas/BatismoDoMembro";
import { DetalheDoLancamento } from "./paginas/DetalheDoLancamento";
import { DetalheDoMembro } from "./paginas/DetalheDoMembro";
import { EditarApresentacao } from "./paginas/EditarApresentacao";
import { EditarIgreja } from "./paginas/EditarIgreja";
import { EditarMembro } from "./paginas/EditarMembro";
import { Fechamentos } from "./paginas/Fechamentos";
import { Financeiro } from "./paginas/Financeiro";
import { Igrejas } from "./paginas/Igrejas";
import { Inicio } from "./paginas/Inicio";
import { Login } from "./paginas/Login";
import { Membros } from "./paginas/Membros";
import { NaoEncontrada } from "./paginas/NaoEncontrada";
import { NovaApresentacao } from "./paginas/NovaApresentacao";
import { NovaFilial } from "./paginas/NovaFilial";
import { NovaMatriz } from "./paginas/NovaMatriz";
import { NovoLancamento } from "./paginas/NovoLancamento";
import { NovoMembro } from "./paginas/NovoMembro";
import { PaginaDeErro } from "./paginas/PaginaDeErro";
import { PromocaoDoMembro } from "./paginas/PromocaoDoMembro";
import { Registros } from "./paginas/Registros";
import { RelatorioFinanceiro } from "./paginas/RelatorioFinanceiro";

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
            children: [
              { path: "igrejas", Component: Igrejas },
              // Porteiro dentro de porteiro: para cadastrar e editar, precisa ver e gerenciar.
              {
                element: <RotaComPermissao permissao="Igrejas.Gerenciar" />,
                children: [
                  { path: "igrejas/nova", Component: NovaMatriz },
                  {
                    path: "igrejas/:matrizId/filiais/nova",
                    Component: NovaFilial,
                  },
                  { path: "igrejas/:id/editar", Component: EditarIgreja },
                ],
              },
            ],
          },
          {
            element: <RotaComPermissao permissao="Membros.Ver" />,
            children: [
              { path: "membros", Component: Membros },
              { path: "membros/:id", Component: DetalheDoMembro },
              {
                element: <RotaComPermissao permissao="Membros.Gerenciar" />,
                children: [
                  // O trecho fixo "novo" ganha do dinâmico ":id" na mesma posição.
                  { path: "membros/novo", Component: NovoMembro },
                  { path: "membros/:id/editar", Component: EditarMembro },
                ],
              },
              // Mudar o cargo: só quem promove (o Pastor).
              {
                element: <RotaComPermissao permissao="Membros.Promover" />,
                children: [
                  { path: "membros/:id/promocao", Component: PromocaoDoMembro },
                ],
              },
              // O batismo é um registro: para ver a ficha e cuidar dos registros.
              {
                element: <RotaComPermissao permissao="Registros.Gerenciar" />,
                children: [
                  { path: "membros/:id/batismo", Component: BatismoDoMembro },
                ],
              },
            ],
          },
          {
            element: <RotaComPermissao permissao="Aniversariantes.Ver" />,
            children: [{ path: "aniversariantes", Component: Aniversariantes }],
          },
          {
            element: <RotaComPermissao permissao="Registros.Gerenciar" />,
            children: [
              { path: "registros", Component: Registros },
              {
                path: "registros/apresentacoes/nova",
                Component: NovaApresentacao,
              },
              {
                path: "registros/apresentacoes/:id/editar",
                Component: EditarApresentacao,
              },
            ],
          },
          {
            element: <RotaComPermissao permissao="Financeiro.Lancar" />,
            children: [
              { path: "financeiro", Component: Financeiro },
              { path: "financeiro/novo", Component: NovoLancamento },
              { path: "financeiro/relatorio", Component: RelatorioFinanceiro },
              { path: "financeiro/fechamentos", Component: Fechamentos },
              { path: "financeiro/:id", Component: DetalheDoLancamento },
            ],
          },
          { path: "*", Component: NaoEncontrada },
        ],
      },
    ],
  },
]);
