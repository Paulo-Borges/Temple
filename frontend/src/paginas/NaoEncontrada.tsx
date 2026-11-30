import { Link, useLocation } from "react-router";

// A rota "*": qualquer endereço que nenhuma outra rota reconheceu.
export function NaoEncontrada() {
  const { pathname } = useLocation();

  return (
    <section className="text-center">
      <p className="text-5xl font-bold text-temple-dourado">404</p>
      <h2 className="mt-2 text-lg font-semibold text-temple-azul">
        Página não encontrada
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Não existe nenhuma página em{" "}
        <code className="rounded bg-slate-100 px-1">{pathname}</code>.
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
