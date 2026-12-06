import axios, { isAxiosError } from "axios";
import { lerSessao } from "../autenticacao/sessao";
import { URL_DA_API } from "../configuracao";

// A instância única do Axios: toda chamada à API passa por aqui.
export const api = axios.create({
  baseURL: URL_DA_API,
  timeout: 15_000,
});

// Interceptor de requisição: roda antes de cada chamada e põe o token da sessão no cabeçalho.
// Sem sessão (na tela de login, por exemplo), a chamada sai sem token.
api.interceptors.request.use((configuracao) => {
  const sessao = lerSessao();

  if (sessao !== null) {
    configuracao.headers.Authorization = `Bearer ${sessao.token}`;
  }

  return configuracao;
});

type Ouvinte = () => void;

// Quem quer ser avisado quando a API recusar o token (o ProvedorDeAutenticacao).
const ouvintesDoTokenRecusado = new Set<Ouvinte>();

// Inscreve um ouvinte e devolve a função que cancela a inscrição,
// no mesmo padrão do addEventListener/removeEventListener.
export function aoRecusarToken(ouvinte: Ouvinte): () => void {
  ouvintesDoTokenRecusado.add(ouvinte);

  return () => {
    ouvintesDoTokenRecusado.delete(ouvinte);
  };
}

// Interceptor de resposta: um 401 numa chamada que levou token quer dizer que o token venceu
// ou foi recusado. O 401 do próprio login (senha errada) vai sem token e passa direto.
api.interceptors.response.use(undefined, (erro: unknown) => {
  if (
    isAxiosError(erro) &&
    erro.response !== undefined &&
    erro.response.status === 401 &&
    erro.config !== undefined &&
    erro.config.headers.has("Authorization")
  ) {
    for (const ouvinte of ouvintesDoTokenRecusado) {
      ouvinte();
    }
  }

  // Devolve o erro para quem chamou: a tela continua sabendo que a chamada falhou.
  return Promise.reject(erro);
});

// Numa chamada com responseType "blob" (os PDFs), até o corpo do erro chega como
// Blob. Este interceptor lê o Blob de volta como JSON, e o mensagemDoErro continua
// achando o detail do ProblemDetails ("Certificado nº 99 não encontrado.").
api.interceptors.response.use(undefined, async (erro: unknown) => {
  if (
    isAxiosError(erro) &&
    erro.response !== undefined &&
    erro.response.data instanceof Blob &&
    erro.response.data.type.includes("json")
  ) {
    try {
      const corpo: unknown = JSON.parse(await erro.response.data.text());
      erro.response.data = corpo;
    } catch {
      // Um corpo que não é JSON de verdade: o erro segue com o Blob, como veio.
    }
  }

  return Promise.reject(erro);
});
