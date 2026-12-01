import { Link } from "react-router";
import { ROTULOS_DE_PERFIL } from "../api/tipos/enums";
import type { Perfil } from "../api/tipos/enums";

type SemPermissaoProps = {
  perfis: readonly Perfil[];
};

// O "403" do front: aparece dentro do layout, no lugar da página que o perfil não acessa.
export function SemPermissao({ perfis }: SemPermissaoProps) {
  const descricaoDosPerfis =
    perfis.length === 0
      ? "nenhum perfil"
      : perfis.map((perfil) => ROTULOS_DE_PERFIL[perfil]).join(", ");

  return (
    <section className="text-center">
      <p className="text-sm font-semibold text-temple-dourado">403</p>
      <h2 className="mt-2 text-2xl font-bold text-temple-azul">
        Sem permissão
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        O seu perfil não tem acesso a esta página.
      </p>
      <p className="mt-1 text-sm text-slate-600">
        Seus perfis: {descricaoDosPerfis}.
      </p>
      <Link
        to="/"
        className="mt-6 inline-block rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90"
      >
        Voltar ao início
      </Link>
    </section>
  );
}
