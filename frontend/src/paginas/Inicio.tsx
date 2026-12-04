import { useEffect, useState } from "react";
import { usePode } from "../autenticacao/permissoes";
import type { Permissao } from "../autenticacao/permissoes";
import { CampoDeBusca } from "../components/CampoDeBusca";
import { CartaoDeModulo } from "../components/CartaoDeModulo";
import { PainelDeAniversariantes } from "../components/PainelDeAniversariantes";

type Modulo = {
  titulo: string;
  descricao: string;
  caminho: string;
  permissao: Permissao;
};

// readonly: a lista é fixa, e o TypeScript recusa push, pop ou qualquer alteração nela.
const modulos: readonly Modulo[] = [
  {
    titulo: "Igrejas",
    descricao: "A matriz e as filiais, com endereço, CNPJ e situação.",
    caminho: "/igrejas",
    permissao: "Igrejas.Ver",
  },
  {
    titulo: "Membros",
    descricao:
      "Cadastro, cargos, aniversariantes e o alcance por igreja e por grupo.",
    caminho: "/membros",
    permissao: "Membros.Ver",
  },
  {
    titulo: "Aniversariantes",
    descricao: "Quem faz aniversário em cada mês, dia a dia, com a idade.",
    caminho: "/aniversariantes",
    permissao: "Aniversariantes.Ver",
  },
  {
    titulo: "Registros",
    descricao: "Batismos, apresentações de crianças e certificados em PDF.",
    caminho: "/registros",
    permissao: "Registros.Gerenciar",
  },
  {
    titulo: "Financeiro",
    descricao:
      "Dízimos, ofertas, despesas, relatórios, fechamento do mês e recibos.",
    caminho: "/financeiro",
    permissao: "Financeiro.Lancar",
  },
];

// Minúsculas e sem acento: "dizimo" encontra "Dízimos".
function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function Inicio() {
  const [busca, setBusca] = useState("");
  const pode = usePode();

  // Estado derivado: calculado a cada renderização a partir do perfil e da busca, sem um useState próprio.
  const modulosDoPerfil = modulos.filter((modulo) => pode(modulo.permissao));
  const termo = normalizar(busca);
  const modulosVisiveis = modulosDoPerfil.filter((modulo) =>
    normalizar(`${modulo.titulo} ${modulo.descricao}`).includes(termo),
  );

  // Sincroniza algo de fora do React (o título da aba) com o estado.
  // A limpeza devolve o título padrão quando a página sai da tela (troca de rota).
  useEffect(() => {
    document.title =
      termo === "" ? "Temple" : `Temple · busca: ${busca.trim()}`;

    return () => {
      document.title = "Temple";
    };
  }, [termo, busca]);

  if (modulosDoPerfil.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        O seu perfil ainda não tem acesso a nenhum módulo.
      </p>
    );
  }

  return (
    <>
      {pode("Aniversariantes.Ver") && (
        <div className="mb-8">
          <PainelDeAniversariantes />
        </div>
      )}
      <h2 className="text-lg font-semibold text-temple-azul">
        O que o sistema já faz
      </h2>

      <div className="mt-4">
        <CampoDeBusca valor={busca} aoMudar={setBusca} />
        <p className="mt-2 text-xs text-slate-500">
          {modulosVisiveis.length} de {modulosDoPerfil.length} módulos
        </p>
      </div>

      {modulosVisiveis.length === 0 ? (
        <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
          Nenhum módulo encontrado para “{busca.trim()}”.
        </p>
      ) : (
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {modulosVisiveis.map((modulo) => (
            <CartaoDeModulo
              key={modulo.caminho}
              titulo={modulo.titulo}
              descricao={modulo.descricao}
              caminho={modulo.caminho}
            />
          ))}
        </ul>
      )}
    </>
  );
}
