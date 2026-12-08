import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import type { ChangeEvent } from "react";
import { mensagemDoErro } from "../api/erros";
import {
  chaveDaFoto,
  ehTipoDeFoto,
  enviarFoto,
  obterCarteirinha,
  problemaDaFoto,
  TIPOS_ACEITOS,
  useFoto,
} from "../api/fotos";
import type { Guid } from "../api/tipos/comum";
import { lerComoEnderecoDeDados } from "../navegador/arquivos";
import { prepararFotoParaCarteirinha } from "../navegador/imagens";
import { AcoesDoPdf } from "./AcoesDoPdf";

const classeDaAcao =
  "rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60";

type QuadroDaFotoProps = {
  // null: não há foto para mostrar.
  endereco: string | null;
  descricao: string;
};

// O quadro 3 × 4 da carteirinha (24 × 32 mm), aqui em 96 × 128 pixels.
function QuadroDaFoto({ endereco, descricao }: QuadroDaFotoProps) {
  return (
    <div className="flex h-32 w-24 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-300 bg-slate-50">
      {endereco === null ? (
        <span className="text-xs text-slate-400">Sem foto</span>
      ) : (
        // object-contain: como o FitArea da carteirinha, a foto inteira, sem distorcer.
        <img
          src={endereco}
          alt={descricao}
          className="h-full w-full object-contain"
        />
      )}
    </div>
  );
}

type FotoNoCabecalhoProps = {
  membroId: Guid;
};

// A miniatura ao lado do nome. A consulta é a mesma da seção: o TanStack Query
// faz uma requisição só para as duas.
export function FotoNoCabecalho({ membroId }: FotoNoCabecalhoProps) {
  const foto = useFoto(membroId);

  // Carregando, com erro ou sem foto: o cabeçalho fica só com o nome.
  if (!foto.isSuccess || foto.data === null) {
    return null;
  }

  // alt="": o nome já está escrito ao lado, e o leitor de tela não precisa ouvir de novo.
  return (
    <img
      src={foto.data}
      alt=""
      className="h-16 w-12 rounded-md border border-slate-300 object-cover"
    />
  );
}

type FotoECarteirinhaProps = {
  membroId: Guid;
  nome: string;
  membroAtivo: boolean;
  // As permissões vêm da ficha: o componente não precisa saber quem está logado.
  podeEnviar: boolean;
  podeEmitir: boolean;
};

export function FotoECarteirinha({
  membroId,
  nome,
  membroAtivo,
  podeEnviar,
  podeEmitir,
}: FotoECarteirinhaProps) {
  const foto = useFoto(membroId);

  return (
    <section>
      <h3 className="font-semibold text-temple-azul">Foto e carteirinha</h3>
      <div className="mt-3 flex flex-wrap gap-6 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
        <QuadroDaFoto
          endereco={foto.isSuccess ? foto.data : null}
          descricao={`Foto de ${nome}`}
        />

        <div className="min-w-60 flex-1 space-y-4">
          {foto.isPending && (
            <p className="text-slate-500">Carregando a foto…</p>
          )}
          {foto.isError && (
            <p className="text-red-700">{mensagemDoErro(foto.error)}</p>
          )}

          {/* Membro desativado não recebe foto nova (422): o envio nem aparece. */}
          {podeEnviar && membroAtivo && foto.isSuccess && (
            <EnvioDaFoto membroId={membroId} temFoto={foto.data !== null} />
          )}

          {podeEmitir && foto.isSuccess && (
            <Carteirinha
              membroId={membroId}
              membroAtivo={membroAtivo}
              temFoto={foto.data !== null}
            />
          )}
        </div>
      </div>
    </section>
  );
}

type EnvioDaFotoProps = {
  membroId: Guid;
  temFoto: boolean;
};

// A foto já recortada (a que vai para a API) e a prévia dela, que andam sempre juntas.
type FotoEscolhida = {
  arquivo: File;
  previa: string;
};

function EnvioDaFoto({ membroId, temFoto }: EnvioDaFotoProps) {
  const clienteDeConsultas = useQueryClient();
  const [escolhida, setEscolhida] = useState<FotoEscolhida | null>(null);
  const [problema, setProblema] = useState<string | null>(null);

  const envio = useMutation({
    mutationFn: (arquivo: File) => enviarFoto(membroId, arquivo),
    onSuccess: async () => {
      // A foto nova chega antes de a prévia sumir: a tela não pisca sem foto.
      await clienteDeConsultas.invalidateQueries({
        queryKey: chaveDaFoto(membroId),
      });
      setEscolhida(null);
    },
  });

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const { files } = evento.currentTarget;
    const arquivo = files === null ? null : files.item(0);
    // Limpa o campo: escolher o mesmo arquivo de novo dispara o change outra vez.
    evento.currentTarget.value = "";
    envio.reset();
    setEscolhida(null);

    if (arquivo === null) {
      return;
    }

    // O tipo é conferido na original; o tamanho, na recortada: uma foto de 5 MB
    // da câmera sai do recorte com uns 100 KB e passa.
    if (!ehTipoDeFoto(arquivo)) {
      setProblema("Escolha uma foto JPEG ou PNG.");
      return;
    }

    let preparada: File;

    try {
      preparada = await prepararFotoParaCarteirinha(arquivo);
    } catch {
      // Um arquivo com nome de foto que o navegador não consegue desenhar.
      setProblema("Não foi possível ler a imagem. Escolha outra foto.");
      return;
    }

    const motivo = problemaDaFoto(preparada);
    setProblema(motivo);

    if (motivo === null) {
      setEscolhida({
        arquivo: preparada,
        previa: await lerComoEnderecoDeDados(preparada),
      });
    }
  }

  return (
    <div className="space-y-3">
      {/* O <input> fica escondido, e o <label> faz o papel de botão: clicar nele abre a janela. */}
      <label className={`inline-block cursor-pointer ${classeDaAcao}`}>
        {temFoto ? "Trocar foto" : "Escolher foto"}
        <input
          type="file"
          accept={TIPOS_ACEITOS}
          onChange={escolher}
          className="sr-only"
        />
      </label>
      <p className="text-xs text-slate-500">
        JPEG ou PNG, de frente. A foto é recortada em 3 × 4 pelo centro e
        reduzida antes do envio: confira a prévia.
      </p>

      {problema !== null && (
        <p role="alert" className="text-red-700">
          {problema}
        </p>
      )}

      {escolhida !== null && (
        <div className="flex flex-wrap items-end gap-4">
          <figure>
            <QuadroDaFoto
              endereco={escolhida.previa}
              descricao="Prévia da foto escolhida"
            />
            <figcaption className="mt-1 text-xs text-slate-500">
              Prévia
            </figcaption>
          </figure>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={envio.isPending}
              onClick={() => envio.mutate(escolhida.arquivo)}
              className="rounded-md bg-temple-azul px-3 py-1.5 text-sm font-medium text-white hover:bg-temple-azul/90 disabled:opacity-60"
            >
              {envio.isPending ? "Enviando…" : "Enviar foto"}
            </button>
            <button
              type="button"
              disabled={envio.isPending}
              onClick={() => setEscolhida(null)}
              className={classeDaAcao}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {envio.isError && (
        <p role="alert" className="text-red-700">
          {mensagemDoErro(envio.error)}
        </p>
      )}
      {envio.isSuccess && (
        <p role="status" className="text-emerald-700">
          Foto enviada.
        </p>
      )}
    </div>
  );
}

type CarteirinhaProps = {
  membroId: Guid;
  membroAtivo: boolean;
  temFoto: boolean;
};

// As recusas que a tela já conhece aparecem antes do clique. A do batismo
// fica com a API, que responde 422 com a mensagem.
function Carteirinha({ membroId, membroAtivo, temFoto }: CarteirinhaProps) {
  if (!membroAtivo) {
    return (
      <p className="text-slate-500">
        Membro desativado não recebe carteirinha.
      </p>
    );
  }

  if (!temFoto) {
    return (
      <p className="text-slate-500">
        Envie a foto do membro para emitir a carteirinha.
      </p>
    );
  }

  return (
    <AcoesDoPdf rotulo="Carteirinha" obter={() => obterCarteirinha(membroId)} />
  );
}
