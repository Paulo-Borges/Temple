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
