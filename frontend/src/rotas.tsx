import { createBrowserRouter } from "react-router";
import type { RouteObject } from "react-router";
import { RotaComPermissao } from "./autenticacao/RotaComPermissao";
import { RotaProtegida } from "./autenticacao/RotaProtegida";
import { LayoutPrincipal } from "./components/LayoutPrincipal";
import { CarregandoOSistema } from "./paginas/CarregandoOSistema";
import { PaginaDeErro } from "./paginas/PaginaDeErro";

// As páginas são carregadas sob demanda: cada import() vira um arquivo separado
// no build, baixado só quando a rota é aberta. Ficam no pacote principal só as
// peças de toda navegação: os porteiros, o layout e as telas de erro e de espera.

// O mapa do site. É uma função, e não uma constante: ao carregar uma página sob
// demanda, o roteador grava o resultado nos próprios objetos das rotas, então cada
// roteador (o do app, os dos testes) precisa dos seus.
export function criarRotas(): RouteObject[] {
  return [
    {
      // O login fica fora da RotaProtegida e do layout: é a única página aberta a todos.
      path: "/login",
      lazy: {
        Component: async () => (await import("./paginas/Login")).Login,
      },
      ErrorBoundary: PaginaDeErro,
      // Na primeira visita, enquanto o código da página chega.
      HydrateFallback: CarregandoOSistema,
    },
    {
      // A rota raiz é o porteiro: sem sessão, manda para o login.
      path: "/",
      Component: RotaProtegida,
      ErrorBoundary: PaginaDeErro,
      HydrateFallback: CarregandoOSistema,
      children: [
        {
          // Rota de layout (sem path): só desenha a moldura; as filhas aparecem no <Outlet /> dele.
          Component: LayoutPrincipal,
          children: [
            {
              index: true,
              lazy: {
                Component: async () =>
                  (await import("./paginas/Inicio")).Inicio,
              },
            },
            // Cada grupo de páginas passa pelo porteiro da permissão (rota sem path, com element,
            // porque o componente recebe uma prop).
            {
              element: <RotaComPermissao permissao="Igrejas.Ver" />,
              children: [
                {
                  path: "igrejas",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Igrejas")).Igrejas,
                  },
                },
                // Porteiro dentro de porteiro: para cadastrar e editar, precisa ver e gerenciar.
                {
                  element: <RotaComPermissao permissao="Igrejas.Gerenciar" />,
                  children: [
                    {
                      path: "igrejas/nova",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/NovaMatriz")).NovaMatriz,
                      },
                    },
                    {
                      path: "igrejas/:matrizId/filiais/nova",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/NovaFilial")).NovaFilial,
                      },
                    },
                    {
                      path: "igrejas/:id/editar",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/EditarIgreja")).EditarIgreja,
                      },
                    },
                  ],
                },
              ],
            },
            {
              element: <RotaComPermissao permissao="Membros.Ver" />,
              children: [
                {
                  path: "membros",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Membros")).Membros,
                  },
                },
                {
                  path: "membros/:id",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/DetalheDoMembro"))
                        .DetalheDoMembro,
                  },
                },
                {
                  element: <RotaComPermissao permissao="Membros.Gerenciar" />,
                  children: [
                    // O trecho fixo "novo" ganha do dinâmico ":id" na mesma posição.
                    {
                      path: "membros/novo",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/NovoMembro")).NovoMembro,
                      },
                    },
                    {
                      path: "membros/:id/editar",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/EditarMembro")).EditarMembro,
                      },
                    },
                  ],
                },
                // Mudar o cargo: só quem promove (o Pastor).
                {
                  element: <RotaComPermissao permissao="Membros.Promover" />,
                  children: [
                    {
                      path: "membros/:id/promocao",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/PromocaoDoMembro"))
                            .PromocaoDoMembro,
                      },
                    },
                  ],
                },
                // O batismo é um registro: para ver a ficha e cuidar dos registros.
                {
                  element: <RotaComPermissao permissao="Registros.Gerenciar" />,
                  children: [
                    {
                      path: "membros/:id/batismo",
                      lazy: {
                        Component: async () =>
                          (await import("./paginas/BatismoDoMembro"))
                            .BatismoDoMembro,
                      },
                    },
                  ],
                },
              ],
            },
            {
              element: <RotaComPermissao permissao="Aniversariantes.Ver" />,
              children: [
                {
                  path: "aniversariantes",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Aniversariantes"))
                        .Aniversariantes,
                  },
                },
              ],
            },
            {
              element: <RotaComPermissao permissao="Registros.Gerenciar" />,
              children: [
                {
                  path: "registros",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Registros")).Registros,
                  },
                },
                {
                  path: "registros/apresentacoes/nova",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/NovaApresentacao"))
                        .NovaApresentacao,
                  },
                },
                {
                  path: "registros/apresentacoes/:id/editar",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/EditarApresentacao"))
                        .EditarApresentacao,
                  },
                },
              ],
            },
            {
              element: <RotaComPermissao permissao="Financeiro.Lancar" />,
              children: [
                {
                  path: "financeiro",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Financeiro")).Financeiro,
                  },
                },
                {
                  path: "financeiro/novo",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/NovoLancamento")).NovoLancamento,
                  },
                },
                {
                  path: "financeiro/relatorio",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/RelatorioFinanceiro"))
                        .RelatorioFinanceiro,
                  },
                },
                {
                  path: "financeiro/fechamentos",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/Fechamentos")).Fechamentos,
                  },
                },
                {
                  path: "financeiro/:id",
                  lazy: {
                    Component: async () =>
                      (await import("./paginas/DetalheDoLancamento"))
                        .DetalheDoLancamento,
                  },
                },
              ],
            },
            {
              path: "*",
              lazy: {
                Component: async () =>
                  (await import("./paginas/NaoEncontrada")).NaoEncontrada,
              },
            },
          ],
        },
      ],
    },
  ];
}

// O roteador do app. Criado uma vez só, fora dos componentes, e entregue ao <RouterProvider>.
export const roteador = createBrowserRouter(criarRotas());
