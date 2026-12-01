import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Porta fixa: a 5173 fica livre para outro trabalho, e a API libera esta origem no CORS.
  // strictPort: com a 5174 ocupada, o Vite para com erro em vez de pular para outra porta.
  server: { port: 5174, strictPort: true },
});
