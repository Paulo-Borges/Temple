import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router/dom";
import "./index.css";
import { roteador } from "./rotas";

const elementoRaiz = document.getElementById("root");

// Sem o "!": se o index.html perder a <div id="root">, o erro diz exatamente o que faltou.
if (elementoRaiz === null) {
  throw new Error("Elemento #root não encontrado no index.html.");
}

createRoot(elementoRaiz).render(
  <StrictMode>
    <RouterProvider router={roteador} />
  </StrictMode>,
);
