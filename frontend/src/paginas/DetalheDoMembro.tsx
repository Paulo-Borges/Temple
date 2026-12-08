import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Link, useLocation, useParams } from "react-router";
import { z } from "zod";
import { chaveDoBatismo, useBatismo } from "../api/batismos";
import {
  emitirCertificadoDeBatismo,
  emitirCertificadoDePromocao,
} from "../api/certificados";
import { mensagemDoErro } from "../api/erros";
import { ehGuid, formatarData, formatarDataEHora } from "../api/formatos";
import { useIgreja } from "../api/igrejas";
import {
  ativarMembro,
  CHAVE_DOS_MEMBROS,
  chaveDoHistoricoDeCargos,
  desativarMembro,
  useHistoricoDeCargos,
  useMembro,
} from "../api/membros";
import type { Guid } from "../api/tipos/comum";
import { ROTULOS_DE_CARGO, ROTULOS_DE_GRUPO } from "../api/tipos/enums";
import type { MembroResponse } from "../api/tipos/membros";
import { usePode } from "../autenticacao/permissoes";
import { Certificado } from "../components/Certificado";
import {
  FotoECarteirinha,
  FotoNoCabecalho,
} from "../components/FotoECarteirinha";
import type { EstadoDaFichaDepoisDaPromocao } from "../components/FormularioDaPromocao";

const classeDoLink =
  "text-sm font-medium text-temple-azul underline hover:no-underline";

const classeDaAcao =
  "rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-60";

// O estado da navegação vem de fora do código (o histórico do navegador guarda
// qualquer coisa): o Zod confere, e o satisfies garante que o esquema bate com o
// tipo que o formulário da promoção monta.
const esquemaDoEstado = z.object({
  cargoAlteradoPara: z.string(),
}) satisfies z.ZodType<EstadoDaFichaDepoisDaPromocao>;

// /membros/:id
export function DetalheDoMembro() {
  // O tipo é string | undefined: o TypeScript não sabe em qual rota este componente está.
  const { id } = useParams();

  // Um id fora do formato nem vai para a API.
  if (id === undefined || !ehGuid(id)) {
    return (
      <section>
        <h2 className="text-lg font-semibold text-temple-azul">
          Endereço inválido
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          “{id}” não é o id de um membro.
        </p>
        <Link to="/membros" className={`mt-4 inline-block ${classeDoLink}`}>
          Voltar para Membros
        </Link>
      </section>
    );
  }

  return <FichaDoMembro id={id} />;
}

function FichaDoMembro({ id }: { id: Guid }) {
  const membro = useMembro(id);
  const pode = usePode();

  const estado = esquemaDoEstado.safeParse(useLocation().state);
  // Com o estado, a ficha acabou de voltar do formulário da promoção.
  const cargoAlteradoPara = estado.success
    ? estado.data.cargoAlteradoPara
    : null;

  if (membro.isPending) {
    return <p className="text-sm text-slate-500">Carregando o membro…</p>;
  }

  if (membro.isError) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
        <p>{mensagemDoErro(membro.error)}</p>
        <Link to="/membros" className="mt-3 inline-block font-medium underline">
          Voltar para Membros
        </Link>
      </div>
    );
  }

  const dados = membro.data;
  const { endereco } = dados;

  return (
    <section className="space-y-6">
      {cargoAlteradoPara !== null && (
        <p
          role="status"
          className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800"
        >
          Cargo alterado para {cargoAlteradoPara}.
        </p>
      )}
      <div>
        <Link to="/membros" className={classeDoLink}>
          ← Membros
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <FotoNoCabecalho membroId={id} />
          <h2 className="text-lg font-semibold text-temple-azul">
            {dados.nome}
          </h2>
          {!dados.ativo && (
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              Inativo
            </span>
          )}
        </div>
        {pode("Membros.Gerenciar") && <AcoesDoMembro membro={dados} />}
      </div>

      <dl className="grid gap-4 rounded-lg border border-slate-200 bg-white p-6 text-sm shadow-sm sm:grid-cols-2">
        <Item rotulo="Matrícula">{dados.matricula}</Item>
        <Item rotulo="Data de nascimento">
          {formatarData(dados.dataNascimento)}
        </Item>
        <Item rotulo="Cargo">{ROTULOS_DE_CARGO[dados.cargoAtual]}</Item>
        <Item rotulo="Grupo">
          {dados.grupo === null ? "Sem grupo" : ROTULOS_DE_GRUPO[dados.grupo]}
        </Item>
        {/* Os Líderes veem membros, mas não as igrejas (GET /api/igrejas/{id} daria 403). */}
        {pode("Igrejas.Ver") && (
          <Item rotulo="Igreja">
            <NomeDaIgreja id={dados.igrejaId} />
          </Item>
        )}
        <Item rotulo="Endereço">
          {endereco.logradouro}, {endereco.numero}
          {endereco.complemento === null ? "" : ` (${endereco.complemento})`}
          <br />
          {endereco.bairro} · {endereco.cidade}/{endereco.uf} · CEP{" "}
          {endereco.cep}
        </Item>
      </dl>

      <FotoECarteirinha
        membroId={id}
        nome={dados.nome}
        membroAtivo={dados.ativo}
        podeEnviar={pode("Membros.Gerenciar")}
        podeEmitir={pode("Certificados.Emitir")}
      />

      {/* O batismo só aparece para quem cuida dos registros (Pastor e Secretário). */}
      {pode("Registros.Gerenciar") && (
        <BatismoNaFicha membroId={id} membroAtivo={dados.ativo} />
      )}

      <HistoricoDeCargos
        membroId={id}
        membroAtivo={dados.ativo}
        destacarAUltima={cargoAlteradoPara !== null}
      />
    </section>
  );
}

// <dt> é o rótulo e <dd> o valor: a lista de descrição é a tag certa para "campo: valor".
function Item({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-slate-500">{rotulo}</dt>
      <dd className="mt-1 text-slate-800">{children}</dd>
    </div>
  );
}

function NomeDaIgreja({ id }: { id: Guid }) {
  const igreja = useIgreja(id);

  if (igreja.isPending) {
    return <span className="text-slate-400">Carregando…</span>;
  }

  if (igreja.isError) {
    return <span className="text-slate-400">Não foi possível carregar.</span>;
  }

  return <>{igreja.data.nome}</>;
}

function AcoesDoMembro({ membro }: { membro: MembroResponse }) {
  const clienteDeConsultas = useQueryClient();

  const situacao = useMutation({
    mutationFn: () =>
      membro.ativo ? desativarMembro(membro.id) : ativarMembro(membro.id),
    // A ficha e as listas mudam: o botão só volta quando a ficha nova chegou.
    onSuccess: () =>
      clienteDeConsultas.invalidateQueries({ queryKey: CHAVE_DOS_MEMBROS }),
  });

  return (
    <div className="mt-3">
      <div className="flex flex-wrap gap-2">
        <Link to={`/membros/${membro.id}/editar`} className={classeDaAcao}>
          Editar
        </Link>
        <button
          type="button"
          disabled={situacao.isPending}
          onClick={() => situacao.mutate()}
          className={classeDaAcao}
        >
          {situacao.isPending
            ? "Salvando…"
            : membro.ativo
              ? "Desativar"
              : "Ativar"}
        </button>
      </div>
      {situacao.isError && (
        <p role="alert" className="mt-2 text-sm text-red-700">
          {mensagemDoErro(situacao.error)}
        </p>
      )}
    </div>
  );
}

type BatismoNaFichaProps = {
  membroId: Guid;
  membroAtivo: boolean;
};

function BatismoNaFicha({ membroId, membroAtivo }: BatismoNaFichaProps) {
  return (
    <section>
      <h3 className="font-semibold text-temple-azul">Batismo</h3>
      <div className="mt-3">
        <ConteudoDoBatismo membroId={membroId} membroAtivo={membroAtivo} />
      </div>
    </section>
  );
}

function ConteudoDoBatismo({ membroId, membroAtivo }: BatismoNaFichaProps) {
  const batismo = useBatismo(membroId);
  const pode = usePode();

  if (batismo.isPending) {
    return <p className="text-sm text-slate-500">Carregando o batismo…</p>;
  }

  if (batismo.isError) {
    return (
      <p className="text-sm text-red-700">{mensagemDoErro(batismo.error)}</p>
    );
  }

  // null: a API respondeu 404, ou seja, ainda não há batismo registrado.
  if (batismo.data === null) {
    return (
      <div className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
        <p>Nenhum batismo registrado.</p>
        {membroAtivo && (
          <Link
            to={`/membros/${membroId}/batismo`}
            className={`mt-3 inline-block ${classeDaAcao}`}
          >
            Registrar batismo
          </Link>
        )}
      </div>
    );
  }

  const { dataBatismo, oficiante, local, numeroDoCertificado } = batismo.data;

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
      <dl className="grid gap-4 sm:grid-cols-3">
        <Item rotulo="Data">{formatarData(dataBatismo)}</Item>
        <Item rotulo="Oficiante">{oficiante}</Item>
        <Item rotulo="Local">{local === null ? "Não informado" : local}</Item>
      </dl>
      <div className="mt-4 flex flex-wrap items-start gap-3">
        {/* Com o certificado emitido, a API recusa a correção (422). */}
        {numeroDoCertificado === null ? (
          <Link to={`/membros/${membroId}/batismo`} className={classeDaAcao}>
            Corrigir batismo
          </Link>
        ) : (
          <p className="text-xs text-slate-500">
            Com o certificado emitido, o batismo não pode mais ser corrigido.
          </p>
        )}
        {/* Um membro desativado não recebe certificado novo, mas a 2ª via continua. */}
        {pode("Certificados.Emitir") &&
          (membroAtivo || numeroDoCertificado !== null) && (
            <Certificado
              numero={numeroDoCertificado}
              emitir={() => emitirCertificadoDeBatismo(membroId)}
              chaveDoRegistro={chaveDoBatismo(membroId)}
            />
          )}
      </div>
    </div>
  );
}

type HistoricoDeCargosProps = {
  membroId: Guid;
  membroAtivo: boolean;
  // Logo depois de uma promoção, a última mudança (a nova) aparece em destaque.
  destacarAUltima: boolean;
};

function HistoricoDeCargos({
  membroId,
  membroAtivo,
  destacarAUltima,
}: HistoricoDeCargosProps) {
  const pode = usePode();

  return (
    <section>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold text-temple-azul">Histórico de cargos</h3>
        {/* Só o Pastor promove, e um membro desativado não muda de cargo (422). */}
        {pode("Membros.Promover") && membroAtivo && (
          <Link to={`/membros/${membroId}/promocao`} className={classeDaAcao}>
            Mudar cargo
          </Link>
        )}
      </div>
      <div className="mt-3">
        <ConteudoDoHistorico
          membroId={membroId}
          membroAtivo={membroAtivo}
          destacarAUltima={destacarAUltima}
        />
      </div>
    </section>
  );
}

function ConteudoDoHistorico({
  membroId,
  membroAtivo,
  destacarAUltima,
}: HistoricoDeCargosProps) {
  const historico = useHistoricoDeCargos(membroId);
  const pode = usePode();

  if (historico.isPending) {
    return <p className="text-sm text-slate-500">Carregando o histórico…</p>;
  }

  if (historico.isError) {
    return (
      <p className="text-sm text-red-700">{mensagemDoErro(historico.error)}</p>
    );
  }

  if (historico.data.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
        Nenhuma mudança de cargo registrada.
      </p>
    );
  }

  return (
    // Uma <ol>: a ordem (da mais antiga para a mais nova) faz parte do dado.
    <ol className="space-y-3">
      {historico.data.map((mudanca, posicao) => {
        // A API devolve em ordem de data: a mudança que acabou de entrar é a última.
        const emDestaque =
          destacarAUltima && posicao === historico.data.length - 1;

        return (
          <li
            key={mudanca.id}
            className={`rounded-lg border bg-white p-4 text-sm shadow-sm ${emDestaque ? "border-emerald-300 ring-2 ring-emerald-200" : "border-slate-200"}`}
          >
            <div className="flex flex-wrap items-center gap-2">
              {emDestaque && (
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-800">
                  Nova
                </span>
              )}
              <span className="font-medium">
                {formatarData(mudanca.dataPromocao)}
              </span>
              <span>
                {ROTULOS_DE_CARGO[mudanca.cargoAnterior]} →{" "}
                {ROTULOS_DE_CARGO[mudanca.cargoNovo]}
              </span>
              {mudanca.rebaixamento && (
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">
                  Rebaixamento
                </span>
              )}
            </div>
            {mudanca.observacao !== null && (
              <p className="mt-1 text-slate-600">{mudanca.observacao}</p>
            )}
            {/* Os registros antigos não têm autor nem hora: os campos vêm null. */}
            {mudanca.promovidoPorNome !== null &&
              mudanca.registradoEm !== null && (
                <p className="mt-1 text-xs text-slate-500">
                  Registrado por {mudanca.promovidoPorNome} em{" "}
                  {formatarDataEHora(mudanca.registradoEm)}
                </p>
              )}
            {/* Rebaixamento não tem certificado, e membro desativado não recebe um novo (422). */}
            {pode("Certificados.Emitir") &&
              !mudanca.rebaixamento &&
              (membroAtivo || mudanca.numeroDoCertificado !== null) && (
                <div className="mt-3">
                  <Certificado
                    numero={mudanca.numeroDoCertificado}
                    emitir={() =>
                      emitirCertificadoDePromocao(membroId, mudanca.id)
                    }
                    chaveDoRegistro={chaveDoHistoricoDeCargos(membroId)}
                  />
                </div>
              )}
          </li>
        );
      })}
    </ol>
  );
}
