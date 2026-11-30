import { Link } from "react-router";
import { EmConstrucao } from "../components/EmConstrucao";

// Um id no formato de Guid, só para navegar até a rota /membros/:id enquanto não há dados.
const ID_DE_EXEMPLO = "715f866b-0ecb-4924-a363-3ae6ff0cccbc";

export function Membros() {
  return (
    <EmConstrucao
      titulo="Membros"
      descricao="Cadastro, cargos, aniversariantes e o alcance por igreja e por grupo."
      aula="7.4"
    >
      <p className="mt-4 text-sm">
        <Link
          to={`/membros/${ID_DE_EXEMPLO}`}
          className="font-medium text-temple-azul underline hover:no-underline"
        >
          Abrir um membro de exemplo
        </Link>
      </p>
    </EmConstrucao>
  );
}
