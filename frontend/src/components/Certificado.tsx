import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { QueryKey } from "@tanstack/react-query";
import { obterSegundaVia } from "../api/certificados";
import { mensagemDoErro } from "../api/erros";
import type { ArquivoPdf } from "../api/pdf";
import { salvarArquivo } from "../navegador/arquivos";
import { AcoesDoPdf } from "./AcoesDoPdf";

const classeDoBotao =
  "rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60";

type CertificadoProps = {
  // null enquanto o certificado não foi emitido.
  numero: number | null;
  emitir: () => Promise<ArquivoPdf>;
  // A consulta do registro: depois da emissão, ela busca de novo e passa a trazer o número.
  chaveDoRegistro: QueryKey;
};

// Sem número, o botão emite; com número, a 2ª via (Baixar e Imprimir).
export function Certificado({
  numero,
  emitir,
  chaveDoRegistro,
}: CertificadoProps) {
  if (numero === null) {
    return (
      <EmissaoDoCertificado emitir={emitir} chaveDoRegistro={chaveDoRegistro} />
    );
  }

  return <SegundaViaDoCertificado numero={numero} />;
}

type EmissaoDoCertificadoProps = {
  emitir: () => Promise<ArquivoPdf>;
  chaveDoRegistro: QueryKey;
};

function EmissaoDoCertificado({
  emitir,
  chaveDoRegistro,
}: EmissaoDoCertificadoProps) {
  const clienteDeConsultas = useQueryClient();

  const emissao = useMutation({
    mutationFn: emitir,
    // O PDF da emissão já é salvo; o registro busca de novo e mostra o número.
    onSuccess: (arquivo) => {
      salvarArquivo(arquivo);

      return clienteDeConsultas.invalidateQueries({
        queryKey: chaveDoRegistro,
      });
    },
  });

  return (
    <div>
      <button
        type="button"
        disabled={emissao.isPending}
        onClick={() => emissao.mutate()}
        className={classeDoBotao}
      >
        {emissao.isPending ? "Emitindo…" : "Emitir certificado"}
      </button>
      {emissao.isError && (
        <p role="alert" className="mt-1 text-xs text-red-700">
          {mensagemDoErro(emissao.error)}
        </p>
      )}
    </div>
  );
}

// Também usada pela busca da 2ª via em Registros, onde só se tem o número.
export function SegundaViaDoCertificado({ numero }: { numero: number }) {
  return (
    <AcoesDoPdf
      rotulo={`Certificado nº ${numero}`}
      obter={() => obterSegundaVia(numero)}
    />
  );
}
