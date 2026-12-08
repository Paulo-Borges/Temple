import { Outlet } from "react-router";
import { useUsuarioLogado } from "../api/autenticacao";
import { SemPermissao } from "../paginas/SemPermissao";
import { temPermissao } from "./permissoes";
import type { Permissao } from "./permissoes";

type RotaComPermissaoProps = {
  permissao: Permissao;
};

// Segundo porteiro: a RotaProtegida confere se há login; esta confere se o perfil pode entrar.
export function RotaComPermissao({ permissao }: RotaComPermissaoProps) {
  const usuario = useUsuarioLogado();

  // Enquanto o /me não chegou (ou falhou), o LayoutPrincipal já mostra o aviso.
  if (!usuario.isSuccess) {
    return null;
  }

  if (!temPermissao(usuario.data.permissoes, permissao)) {
    return <SemPermissao perfis={usuario.data.perfis} />;
  }

  return <Outlet />;
}
