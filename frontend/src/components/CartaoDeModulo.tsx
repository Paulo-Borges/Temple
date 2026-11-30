import { Link } from "react-router";

type CartaoDeModuloProps = {
  titulo: string;
  descricao: string;
  caminho: string;
};

// O cartão inteiro é um link: o <Link> troca a página sem recarregar o navegador.
export function CartaoDeModulo({
  titulo,
  descricao,
  caminho,
}: CartaoDeModuloProps) {
  return (
    <li>
      <Link
        to={caminho}
        className="block h-full rounded-lg border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-temple-azul/40 focus-visible:outline-none"
      >
        <h3 className="font-semibold text-temple-dourado">{titulo}</h3>
        <p className="mt-2 text-sm text-slate-600">{descricao}</p>
      </Link>
    </li>
  );
}
