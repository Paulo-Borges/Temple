import type { FieldError, UseFormRegisterReturn } from "react-hook-form";
import { OPCOES_DE_UF } from "../api/endereco";
import type { CamposDoEndereco as Endereco } from "../api/endereco";
import { CampoDeSelecao, CampoDeTexto } from "./CamposDoFormulario";

type CampoDoEndereco = keyof Endereco;

type CamposDoEnderecoProps = {
  // Cada formulário diz como registrar e como ler o erro de um campo do endereço:
  // assim o componente serve à Igreja e ao Membro sem conhecer o tipo de nenhum dos dois.
  registrar: (campo: CampoDoEndereco) => UseFormRegisterReturn;
  erroDo: (campo: CampoDoEndereco) => FieldError | undefined;
};

export function CamposDoEndereco({ registrar, erroDo }: CamposDoEnderecoProps) {
  return (
    <fieldset className="grid gap-4 sm:grid-cols-6">
      <legend className="mb-2 text-sm font-semibold text-temple-azul">
        Endereço
      </legend>
      <div className="sm:col-span-4">
        <CampoDeTexto
          rotulo="Logradouro"
          autoComplete="address-line1"
          registro={registrar("logradouro")}
          erro={erroDo("logradouro")}
        />
      </div>
      <div className="sm:col-span-2">
        <CampoDeTexto
          rotulo="Número"
          registro={registrar("numero")}
          erro={erroDo("numero")}
        />
      </div>
      <div className="sm:col-span-3">
        <CampoDeTexto
          rotulo="Complemento (opcional)"
          registro={registrar("complemento")}
          erro={erroDo("complemento")}
        />
      </div>
      <div className="sm:col-span-3">
        <CampoDeTexto
          rotulo="Bairro"
          registro={registrar("bairro")}
          erro={erroDo("bairro")}
        />
      </div>
      <div className="sm:col-span-3">
        <CampoDeTexto
          rotulo="Cidade"
          autoComplete="address-level2"
          registro={registrar("cidade")}
          erro={erroDo("cidade")}
        />
      </div>
      <div className="sm:col-span-1">
        <CampoDeSelecao
          rotulo="UF"
          opcoes={OPCOES_DE_UF}
          textoDaOpcaoVazia="Selecione"
          registro={registrar("uf")}
          erro={erroDo("uf")}
        />
      </div>
      <div className="sm:col-span-2">
        <CampoDeTexto
          rotulo="CEP"
          inputMode="numeric"
          autoComplete="postal-code"
          registro={registrar("cep")}
          erro={erroDo("cep")}
        />
      </div>
    </fieldset>
  );
}
