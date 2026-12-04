import { useEffect, useState } from "react";

// Debounce: devolve o valor só depois que ele ficou parado por `atrasoEmMs`.
// Enquanto a pessoa digita, devolve o último valor que "assentou".
export function useValorAtrasado<T>(valor: T, atrasoEmMs: number): T {
  const [valorAtrasado, setValorAtrasado] = useState(valor);

  useEffect(() => {
    const temporizador = setTimeout(() => setValorAtrasado(valor), atrasoEmMs);

    // Cada tecla nova desmarca o temporizador anterior antes de marcar outro.
    return () => clearTimeout(temporizador);
  }, [valor, atrasoEmMs]);

  return valorAtrasado;
}
