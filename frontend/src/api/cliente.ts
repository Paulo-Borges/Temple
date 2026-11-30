import axios from "axios";
import { TOKEN_DE_DESENVOLVIMENTO, URL_DA_API } from "../configuracao";

// A instância única do Axios: toda chamada à API passa por aqui.
export const api = axios.create({
  baseURL: URL_DA_API,
  timeout: 15_000,
});

// Interceptor de requisição: roda antes de cada chamada e põe o token no cabeçalho.
// Na aula 7.2, o token passa a vir do login.
api.interceptors.request.use((configuracao) => {
  if (TOKEN_DE_DESENVOLVIMENTO !== undefined) {
    configuracao.headers.Authorization = `Bearer ${TOKEN_DE_DESENVOLVIMENTO}`;
  }

  return configuracao;
});
