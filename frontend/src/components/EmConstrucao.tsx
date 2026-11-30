import type { ReactNode } from "react";

type EmConstrucaoProps = {
  titulo: string;
  descricao: string;
  aula: string;
  children?: ReactNode;
};

// O esqueleto das páginas que o Módulo 7 e o Módulo 8 vão preencher.
export function EmConstrucao({
  titulo,
  descricao,
  aula,
  children,
}: EmConstrucaoProps) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-temple-azul">{titulo}</h2>
      <p className="mt-2 text-sm text-slate-600">{descricao}</p>
      <p className="mt-6 rounded-lg border border-dashed border-slate-300 bg-white p-6 text-center text-sm text-slate-500">
        Esta tela está em construção e chega na aula {aula}.
      </p>
      {children}
    </section>
  );
}
