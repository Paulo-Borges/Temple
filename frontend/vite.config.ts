import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { loadEnv } from "vite";
// O defineConfig do Vitest é o do Vite com a chave "test" a mais.
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
// A configuração virou uma função: ela recebe o modo ("development", "production"
// ou "test") e lê o .env desse modo.
export default defineConfig(({ mode }) => {
  const variaveis = loadEnv(mode, process.cwd());

  return {
    plugins: [react(), tailwindcss()],
    // Porta fixa: a 5173 fica livre para outro trabalho, e a API libera esta origem no CORS.
    // strictPort: com a 5174 ocupada, o Vite para com erro em vez de pular para outra porta.
    server: { port: 5174, strictPort: true },
    // O Vitest lê esta mesma configuração: o teste compila o código como o Vite compila.
    test: {
      // Um DOM simulado em Node, para renderizar os componentes sem navegador.
      environment: "jsdom",
      // O jsdom aplica o CORS como o navegador. Com a "página" no mesmo endereço
      // da API, as respostas falsas do MSW não precisam dos cabeçalhos do CORS.
      environmentOptions: { jsdom: { url: variaveis.VITE_URL_DA_API } },
      // Roda antes de cada arquivo de teste.
      setupFiles: ["./src/testes/preparacao.ts"],
    },
  };
});
