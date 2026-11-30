import { isRouteErrorResponse, Link, useRouteError } from "react-router";

// O useRouteError devolve unknown: qualquer coisa pode ter sido lançada.
// O narrowing descobre o que é antes de usar.
function descreverErro(erro: unknown): string {
  if (isRouteErrorResponse(erro)) {
    return `${erro.status} ${erro.statusText}`;
  }

  if (erro instanceof Error) {
    return erro.message;
  }

  return "Erro desconhecido.";
}

// O ErrorBoundary da rota raiz: aparece no lugar do layout quando algo quebra.
export function PaginaDeErro() {
  const erro = useRouteError();

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 text-slate-800">
      <main className="max-w-md text-center">
        <h1 className="text-2xl font-bold text-temple-azul">Algo deu errado</h1>
        <p className="mt-2 text-sm text-slate-600">{descreverErro(erro)}</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-md bg-temple-azul px-4 py-2 text-sm font-medium text-white hover:bg-temple-azul/90"
        >
          Voltar ao início
        </Link>
      </main>
    </div>
  );
}
