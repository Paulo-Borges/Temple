import { setupServer } from "msw/node";
import { URL_DA_API } from "../configuracao";

// A API falsa dos testes. Começa sem nenhuma rota: cada teste declara as
// respostas de que precisa, com servidor.use(...).
export const servidor = setupServer();

// O endereço completo de uma rota, como o Axios vai pedir.
export function urlDaApi(caminho: string): string {
  return `${URL_DA_API}${caminho}`;
}
