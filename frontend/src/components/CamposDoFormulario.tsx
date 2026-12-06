import type { ComponentProps } from "react";
import type { FieldError, UseFormRegisterReturn } from "react-hook-form";

const classeDoCampo =
  "mt-1 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm shadow-sm focus:border-temple-azul focus:ring-1 focus:ring-temple-azul focus:outline-none read-only:bg-slate-100 read-only:text-slate-500 aria-invalid:border-red-500";

// O que os dois campos têm em comum: o rótulo, o registro do React Hook Form e o erro.
type BaseDoCampo = {
  rotulo: string;
  registro: UseFormRegisterReturn;
  erro: FieldError | undefined;
};

// Todas as props de um <input> (type, autoComplete, readOnly...), menos as que o
// componente controla. Omit tira do tipo as chaves que não podem ser passadas.
type CampoDeTextoProps = BaseDoCampo &
  Omit<
    ComponentProps<"input">,
    "id" | "className" | keyof UseFormRegisterReturn
  >;

export function CampoDeTexto({
  rotulo,
  registro,
  erro,
  ...propsDoInput
}: CampoDeTextoProps) {
  // O name do registro ("endereco.cep") serve de id: único no formulário.
  const id = registro.name;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {rotulo}
      </label>
      <input
        id={id}
        aria-invalid={erro !== undefined}
        aria-describedby={erro === undefined ? undefined : `${id}-erro`}
        className={classeDoCampo}
        {...propsDoInput}
        {...registro}
      />
      <MensagemDoErro id={`${id}-erro`} erro={erro} />
    </div>
  );
}

// O mesmo campo, para textos longos: <textarea> no lugar do <input>.
type CampoDeAreaDeTextoProps = BaseDoCampo &
  Omit<
    ComponentProps<"textarea">,
    "id" | "className" | keyof UseFormRegisterReturn
  >;

export function CampoDeAreaDeTexto({
  rotulo,
  registro,
  erro,
  ...propsDaArea
}: CampoDeAreaDeTextoProps) {
  const id = registro.name;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {rotulo}
      </label>
      <textarea
        id={id}
        aria-invalid={erro !== undefined}
        aria-describedby={erro === undefined ? undefined : `${id}-erro`}
        className={classeDoCampo}
        {...propsDaArea}
        {...registro}
      />
      <MensagemDoErro id={`${id}-erro`} erro={erro} />
    </div>
  );
}

// O valor que vai para o formulário e o texto que a pessoa vê.
export type OpcaoDeSelecao = {
  valor: string;
  rotulo: string;
};

type CampoDeSelecaoProps = BaseDoCampo & {
  opcoes: readonly OpcaoDeSelecao[];
  // O texto da primeira opção, a de valor "": "Selecione", "Sem grupo"...
  textoDaOpcaoVazia: string;
};

export function CampoDeSelecao({
  rotulo,
  registro,
  erro,
  opcoes,
  textoDaOpcaoVazia,
}: CampoDeSelecaoProps) {
  const id = registro.name;

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium">
        {rotulo}
      </label>
      <select
        id={id}
        aria-invalid={erro !== undefined}
        aria-describedby={erro === undefined ? undefined : `${id}-erro`}
        className={classeDoCampo}
        {...registro}
      >
        <option value="">{textoDaOpcaoVazia}</option>
        {opcoes.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor}>
            {opcao.rotulo}
          </option>
        ))}
      </select>
      <MensagemDoErro id={`${id}-erro`} erro={erro} />
    </div>
  );
}

type MensagemDoErroProps = {
  id: string;
  erro: FieldError | undefined;
};

function MensagemDoErro({ id, erro }: MensagemDoErroProps) {
  if (erro === undefined || erro.message === undefined) {
    return null;
  }

  return (
    <p id={id} className="mt-1 text-sm text-red-700">
      {erro.message}
    </p>
  );
}
