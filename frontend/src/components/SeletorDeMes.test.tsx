import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SeletorDeMes } from "./SeletorDeMes";

describe("SeletorDeMes", () => {
  it("mostra o mês escolhido numa região com nome", () => {
    render(
      <SeletorDeMes
        rotulo="Mês do relatório"
        valor={{ ano: 2026, mes: 11 }}
        aoMudar={vi.fn()}
        maximo={{ ano: 2026, mes: 12 }}
      />,
    );

    // A busca pelo papel e pelo nome acessível: é como o leitor de tela encontra.
    const regiao = screen.getByRole("navigation", { name: "Mês do relatório" });
    expect(regiao).toHaveTextContent("novembro de 2026");
  });

  it("avisa o mês anterior e o seguinte ao clicar nas setas", async () => {
    const usuario = userEvent.setup();
    // vi.fn(): uma função espiã, que anota cada chamada e os argumentos.
    const aoMudar = vi.fn();
    render(
      <SeletorDeMes
        rotulo="Mês do relatório"
        valor={{ ano: 2026, mes: 11 }}
        aoMudar={aoMudar}
        maximo={{ ano: 2026, mes: 12 }}
      />,
    );

    await usuario.click(screen.getByRole("button", { name: "‹ outubro" }));
    await usuario.click(screen.getByRole("button", { name: "dezembro ›" }));

    expect(aoMudar).toHaveBeenNthCalledWith(1, { ano: 2026, mes: 10 });
    expect(aoMudar).toHaveBeenNthCalledWith(2, { ano: 2026, mes: 12 });
  });

  it("desliga a seta do mês seguinte no máximo", async () => {
    const usuario = userEvent.setup();
    const aoMudar = vi.fn();
    render(
      <SeletorDeMes
        rotulo="Mês a fechar"
        valor={{ ano: 2026, mes: 11 }}
        aoMudar={aoMudar}
        maximo={{ ano: 2026, mes: 11 }}
      />,
    );

    const seguinte = screen.getByRole("button", { name: "dezembro ›" });
    expect(seguinte).toBeDisabled();

    // O user-event respeita o disabled, como o navegador: o clique não chega.
    await usuario.click(seguinte);
    expect(aoMudar).not.toHaveBeenCalled();
  });

  it("passa para janeiro do ano seguinte", async () => {
    const usuario = userEvent.setup();
    const aoMudar = vi.fn();
    render(
      <SeletorDeMes
        rotulo="Mês do relatório"
        valor={{ ano: 2026, mes: 12 }}
        aoMudar={aoMudar}
        maximo={{ ano: 2027, mes: 6 }}
      />,
    );

    await usuario.click(screen.getByRole("button", { name: "janeiro ›" }));

    expect(aoMudar).toHaveBeenCalledWith({ ano: 2027, mes: 1 });
  });

  // O componente é controlado: quem decide o mês é o pai. Só a prop muda a tela.
  it("acompanha o valor que o pai manda", () => {
    const { rerender } = render(
      <SeletorDeMes
        rotulo="Mês do relatório"
        valor={{ ano: 2026, mes: 11 }}
        aoMudar={vi.fn()}
        maximo={{ ano: 2026, mes: 12 }}
      />,
    );

    rerender(
      <SeletorDeMes
        rotulo="Mês do relatório"
        valor={{ ano: 2026, mes: 12 }}
        aoMudar={vi.fn()}
        maximo={{ ano: 2026, mes: 12 }}
      />,
    );

    expect(screen.getByRole("navigation")).toHaveTextContent("dezembro de 2026");
  });
});
