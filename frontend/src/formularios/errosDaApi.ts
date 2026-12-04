import type { FieldValues, Path, UseFormSetError } from "react-hook-form";
import { errosDosCampos, mensagemDoErro, statusDoErro } from "../api/erros";

// Leva o erro da API para onde a pessoa consegue corrigi-lo:
// - 400 com erros por campo: cada mensagem embaixo do seu campo, com o foco no primeiro;
// - 409, se o formulário tiver um campo de conflito (o CNPJ da igreja): embaixo dele;
// - o resto (regra de negócio, permissão, API fora): no topo do formulário (root).
// O genérico Campos é o tipo dos campos de cada formulário: o mesmo código serve a todos,
// e o TypeScript continua conferindo cada caminho.
export function mostrarErroDaApi<Campos extends FieldValues>(
  erro: Error,
  setError: UseFormSetError<Campos>,
  ehCampo: (chave: string) => chave is Path<Campos>,
  campoDoConflito: Path<Campos> | null,
): void {
  const erros = errosDosCampos(erro);

  if (erros !== null) {
    const semCampo: string[] = [];
    let primeiro = true;

    for (const [chave, mensagens] of erros) {
      if (ehCampo(chave)) {
        setError(
          chave,
          { type: "servidor", message: mensagens.join(" ") },
          { shouldFocus: primeiro },
        );
        primeiro = false;
      } else {
        semCampo.push(...mensagens);
      }
    }

    if (semCampo.length > 0) {
      setError("root", { type: "servidor", message: semCampo.join(" ") });
    }

    return;
  }

  if (campoDoConflito !== null && statusDoErro(erro) === 409) {
    setError(
      campoDoConflito,
      { type: "servidor", message: mensagemDoErro(erro) },
      { shouldFocus: true },
    );
    return;
  }

  setError("root", { type: "servidor", message: mensagemDoErro(erro) });
}
