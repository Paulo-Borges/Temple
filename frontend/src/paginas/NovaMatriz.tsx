import { criarMatriz, IGREJA_EM_BRANCO } from "../api/igrejas";
import { FormularioDaIgreja } from "../components/FormularioDaIgreja";

// /igrejas/nova. Só quem tem acesso a todas as igrejas cadastra uma matriz: a API confere.
export function NovaMatriz() {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-temple-azul">Nova matriz</h2>
      <FormularioDaIgreja
        modo="cadastro"
        valoresIniciais={IGREJA_EM_BRANCO}
        salvar={criarMatriz}
      />
    </section>
  );
}
