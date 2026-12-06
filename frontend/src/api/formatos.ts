import type { DataHoraIso, DataIso } from "./tipos/comum";

// 8-4-4-4-12 caracteres hexadecimais, o formato do Guid do C#.
const FORMATO_DE_GUID =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function ehGuid(texto: string): boolean {
  return FORMATO_DE_GUID.test(texto);
}

// A data de hoje no fuso do navegador, no formato do <input type="date">.
export function hojeIso(): DataIso {
  const agora = new Date();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");

  return `${agora.getFullYear()}-${mes}-${dia}`;
}

// "1990-05-05" é lido pelo Date como meia-noite em UTC. Formatar em UTC mantém o
// dia certo: no fuso do Brasil (UTC-3), seria 04/05 às 21h.
const FORMATO_DE_DATA = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" });

const FORMATO_DE_DATA_E_HORA = new Intl.DateTimeFormat("pt-BR", {
  dateStyle: "short",
  timeStyle: "short",
});

// "1990-05-05" → "05/05/1990"
export function formatarData(data: DataIso): string {
  return FORMATO_DE_DATA.format(new Date(data));
}

// "2026-11-27T15:24:25-03:00" → "27/11/2026, 15:24", no fuso do navegador.
export function formatarDataEHora(dataEHora: DataHoraIso): string {
  return FORMATO_DE_DATA_E_HORA.format(new Date(dataEHora));
}

// Um dia do calendário em números, sem hora nem fuso.
export type DiaDoCalendario = {
  ano: number;
  mes: number;
  dia: number;
};

// Hoje no fuso do navegador. O mês do Date começa em 0; aqui, em 1, como no C#.
export function hojeNoCalendario(): DiaDoCalendario {
  const agora = new Date();

  return {
    ano: agora.getFullYear(),
    mes: agora.getMonth() + 1,
    dia: agora.getDate(),
  };
}

const FORMATO_DO_MES = new Intl.DateTimeFormat("pt-BR", {
  month: "long",
  timeZone: "UTC",
});

const FORMATO_DO_DIA = new Intl.DateTimeFormat("pt-BR", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

// 12 → "dezembro"
export function nomeDoMes(mes: number): string {
  return FORMATO_DO_MES.format(Date.UTC(2000, mes - 1, 1));
}

// (2026, 12, 5) → "sábado, 5 de dezembro"
export function nomeDoDia({ ano, mes, dia }: DiaDoCalendario): string {
  const data = new Date(Date.UTC(ano, mes - 1, dia));

  // O 29 de fevereiro não existe fora do ano bissexto: o Date pularia para 1º de
  // março. Sem dia da semana, a data continua certa.
  if (data.getUTCMonth() !== mes - 1) {
    return `${dia} de ${nomeDoMes(mes)}`;
  }

  return FORMATO_DO_DIA.format(data);
}

// (5, 12) → "05/12"
export function diaEMes(dia: number, mes: number): string {
  return `${String(dia).padStart(2, "0")}/${String(mes).padStart(2, "0")}`;
}

// Dinheiro: o número só é formatado na hora de mostrar ("R$ 1.234,56").
const FORMATO_DE_REAIS = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarReais(valor: number): string {
  return FORMATO_DE_REAIS.format(valor);
}

// "1.234,56", "1234,56", "150" ou "0,5": o ponto só como separador de milhar,
// e a vírgula com no máximo 2 casas (a regra da API).
const VALOR_EM_REAIS = /^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/;

// Até 12 dígitos inteiros (R$ 999 bilhões): acima disso, o number do
// JavaScript já não guarda todos os centavos com exatidão.
const LIMITE_DE_DIGITOS = /^\d{1,12}(\.\d{1,2})?$/;

// O texto digitado vira number, ou null se não estiver no formato.
export function lerReais(texto: string): number | null {
  const limpo = texto.trim();

  if (!VALOR_EM_REAIS.test(limpo)) {
    return null;
  }

  // "1.234,56" → "1234.56": o formato que o Number entende.
  const comPonto = limpo.replaceAll(".", "").replace(",", ".");

  if (!LIMITE_DE_DIGITOS.test(comPonto)) {
    return null;
  }

  return Number(comPonto);
}

// Um mês de um ano: os relatórios e os fechamentos são por mês.
export type MesDoAno = {
  ano: number;
  mes: number;
};

export function mesAtual(): MesDoAno {
  const hoje = hojeNoCalendario();

  return { ano: hoje.ano, mes: hoje.mes };
}

// A virada do ano: antes de janeiro vem o dezembro do ano anterior.
export function mesAnteriorA({ ano, mes }: MesDoAno): MesDoAno {
  return mes === 1 ? { ano: ano - 1, mes: 12 } : { ano, mes: mes - 1 };
}

export function mesSeguinteA({ ano, mes }: MesDoAno): MesDoAno {
  return mes === 12 ? { ano: ano + 1, mes: 1 } : { ano, mes: mes + 1 };
}

// Negativo se a vem antes de b, zero se são o mesmo mês, positivo se vem depois.
export function compararMeses(a: MesDoAno, b: MesDoAno): number {
  return a.ano !== b.ano ? a.ano - b.ano : a.mes - b.mes;
}

// (2026, 11) → "novembro de 2026"
export function nomeDoMesDoAno({ ano, mes }: MesDoAno): string {
  return `${nomeDoMes(mes)} de ${ano}`;
}
