import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import { clienteDeConsultas } from "./api/clienteDeConsultas";
import { ProvedorDeAutenticacao } from "./autenticacao/ProvedorDeAutenticacao";
import { roteador } from "./rotas";

const elementoRaiz = document.getElementById("root");

// Sem o "!": se o index.html perder a <div id="root">, o erro diz exatamente o que faltou.
if (elementoRaiz === null) {
  throw new Error("Elemento #root não encontrado no index.html.");
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <QueryClientProvider client={clienteDeConsultas}>
      {/* Dentro do QueryClientProvider: o sair precisa limpar o cache. */}
      <ProvedorDeAutenticacao>
        <RouterProvider router={roteador} />
      </ProvedorDeAutenticacao>
      {/* O painel do cache. Só aparece em desenvolvimento; some no build de produção. */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </StrictMode>,
);
