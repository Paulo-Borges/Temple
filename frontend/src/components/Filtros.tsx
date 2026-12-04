import { useIgrejas } from "../api/igrejas";
import type { OpcaoDeSelecao } from "./CamposDoFormulario";

export const classeDoFiltro =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-temple-azul focus:ring-1 focus:ring-temple-azul focus:outline-none";

type FiltroDeSelecaoProps = {
  rotulo: string;
  valor: string;
  opcoes: readonly OpcaoDeSelecao[];
  textoDaOpcaoVazia: string;
  aoMudar: (valor: string) => void;
};

// Um <select> controlado: o valor vem da URL, e a troca volta para a URL.
export function FiltroDeSelecao({
  rotulo,
  valor,
  opcoes,
  textoDaOpcaoVazia,
  aoMudar,
}: FiltroDeSelecaoProps) {
  return (
    <label className="block text-sm font-medium">
      {rotulo}
      <select
        value={valor}
        onChange={(evento) => aoMudar(evento.target.value)}
        className={classeDoFiltro}
      >
        <option value="">{textoDaOpcaoVazia}</option>
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
    </label>
  );
}

type FiltroDeIgrejaProps = {
  valor: string;
  aoMudar: (valor: string) => void;
};

// Só deve ser desenhado para quem pode ver as igrejas: o useIgrejas fica neste
// componente para a tela dos Líderes não pedir GET /api/igrejas (que daria 403).
export function FiltroDeIgreja({ valor, aoMudar }: FiltroDeIgrejaProps) {
  const igrejas = useIgrejas();

  const opcoes = igrejas.isSuccess
    ? igrejas.data.map((igreja) => ({ valor: igreja.id, rotulo: igreja.nome }))
    : [];

  return (
    <FiltroDeSelecao
      rotulo="Igreja"
      valor={valor}
      opcoes={opcoes}
      textoDaOpcaoVazia="Todas as igrejas"
      aoMudar={aoMudar}
    />
  );
}
