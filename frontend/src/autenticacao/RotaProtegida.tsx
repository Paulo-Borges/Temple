import { Navigate, Outlet, useLocation } from "react-router";
import { useAutenticacao } from "./ContextoDeAutenticacao";

// Rota "porteiro": sem sessão, manda para o login; com sessão, desenha as rotas filhas.
export function RotaProtegida() {
  const { sessao } = useAutenticacao();
  const localizacao = useLocation();

  if (sessao === null) {
    // O state guarda de onde o usuário veio, para voltar para lá depois do login.
    // O replace troca a entrada do histórico: o "voltar" não cai de novo na página protegida.
    return (
      <Navigate
        to="/login"
        replace
        state={{ de: localizacao.pathname + localizacao.search }}
      />
    );
  }

  return <Outlet />;
}
