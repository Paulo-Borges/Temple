import { Link, useParams } from "react-router";

// 8-4-4-4-12 caracteres hexadecimais, o formato do Guid do C#.
const FORMATO_DE_GUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function DetalheDoMembro() {
  // O ":id" da rota "membros/:id". O tipo é string | undefined: o TypeScript não
  // sabe em qual rota este componente está, então obriga a tratar a ausência.
  const { id } = useParams();

  if (id === undefined || !FORMATO_DE_GUID.test(id)) {
    return (
      <section>
        <h2 className="text-lg font-semibold text-temple-azul">
          Endereço inválido
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          “{id}” não é o id de um membro.
        </p>
        <Link
          to="/membros"
          className="mt-4 inline-block text-sm font-medium text-temple-azul underline hover:no-underline"
        >
          Voltar para Membros
        </Link>
      </section>
    );
  }

  return (
    <section>
      <h2 className="text-lg font-semibold text-temple-azul">Membro</h2>
      <p className="mt-2 text-sm text-slate-600">
        Id: <code className="rounded bg-slate-100 px-1">{id}</code>
      </p>
      <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Os dados deste membro chegam na aula 7.4, com GET /api/membros/{id}.
      </p>
      <Link
        to="/membros"
        className="mt-4 inline-block text-sm font-medium text-temple-azul underline hover:no-underline"
      >
        Voltar para Membros
      </Link>
    </section>
  );
}
