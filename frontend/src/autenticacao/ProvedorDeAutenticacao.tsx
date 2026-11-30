import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { aoRecusarToken } from "../api/cliente";
import { ContextoDeAutenticacao } from "./ContextoDeAutenticacao";
import type { Autenticacao, MotivoDaSaida } from "./ContextoDeAutenticacao";
import { apagarSessao, lerSessao, salvarSessao } from "./sessao";
import type { Sessao } from "./sessao";

type ProvedorDeAutenticacaoProps = {
  children: ReactNode;
};

export function ProvedorDeAutenticacao({
  children,
}: ProvedorDeAutenticacaoProps) {
  const clienteDeConsultas = useQueryClient();
  // Inicialização preguiçosa: lê o localStorage só na primeira renderização.
  // É assim que o F5 continua logado.
  const [sessao, setSessao] = useState(lerSessao);
  const [sessaoExpirou, setSessaoExpirou] = useState(false);

  const entrar = useCallback((novaSessao: Sessao) => {
    salvarSessao(novaSessao);
    setSessao(novaSessao);
    setSessaoExpirou(false);
  }, []);

  const sair = useCallback(
    (motivo: MotivoDaSaida) => {
      apagarSessao();
      setSessao(null);
      setSessaoExpirou(motivo === "expirada");
      // O cache tem os dados de quem saiu: o próximo a entrar não pode vê-los.
      clienteDeConsultas.clear();
    },
    [clienteDeConsultas],
  );

  // Sai sozinho na hora em que o token vence, mesmo que nenhuma chamada à API aconteça.
  useEffect(() => {
    if (sessao === null) {
      return;
    }

    const restante = Date.parse(sessao.expiraEm) - Date.now();
    const temporizador = window.setTimeout(() => {
      sair("expirada");
    }, restante);

    return () => {
      window.clearTimeout(temporizador);
    };
  }, [sessao, sair]);

  // Se a API recusar o token (401), sai e avisa na tela de login.
  useEffect(() => {
    const cancelarInscricao = aoRecusarToken(() => {
      sair("expirada");
    });

    // Limpeza: cancela a inscrição quando o provedor sai da tela (e no teste duplo do StrictMode).
    return cancelarInscricao;
  }, [sair]);

  // useMemo: o objeto só é recriado quando um dos valores muda, e os componentes
  // que leem o contexto não renderizam de novo à toa.
  const valor = useMemo<Autenticacao>(
    () => ({ sessao, sessaoExpirou, entrar, sair }),
    [sessao, sessaoExpirou, entrar, sair],
  );

  return (
    <ContextoDeAutenticacao value={valor}>{children}</ContextoDeAutenticacao>
  );
}
